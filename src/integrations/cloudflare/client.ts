import type { CloudflareSession, CloudflareUser, DbError, DbResult } from './types';

export type { CloudflareUser as User, CloudflareSession as Session, Json, AppRole } from './types';

export const CLOUDFLARE_API_URL = (
  import.meta.env.VITE_CLOUDFLARE_API_URL || 'https://kapl3-api.rohitdoshicolg.workers.dev'
).replace(/\/+$/, '');

const CF_SESSION_KEY = 'kapl_cf_session';
const BACKEND_DB_MARKER_KEY = 'kapl_backend_db';
const BACKEND_DB_MARKER_VAL = 'cloudflare:kapl-season3-db-v2';

function clearLegacySupabaseCacheOnce() {
  if (typeof window === 'undefined') return;
  try {
    const prevMarker = localStorage.getItem(BACKEND_DB_MARKER_KEY);
    if (prevMarker === BACKEND_DB_MARKER_VAL) return;

    const isCloudflareUpgrade = Boolean(prevMarker && prevMarker.startsWith('cloudflare:'));

    const exactKeys = [
      'kapl_registered_players',
      'kapl_player_vault',
      'kapl_registered_accounts',
      'kapl_teams',
      'kapl_local_match_state',
      'kapl_local_match_state_kapl-3-mens',
      'kapl_local_match_state_kapl-3-womens',
      'kapl_all_players_cleared',
      'kapl_everything_reset_kapl-3-mens',
      'kapl_everything_reset_kapl-3-womens',
      'kapl_fixtures_kapl-3-mens',
      'kapl_fixtures_kapl-3-womens',
      'kapl_fixtures_customized_kapl-3-mens',
      'kapl_fixtures_customized_kapl-3-womens',
      'cricket_match_state',
    ];
    if (!isCloudflareUpgrade) {
      exactKeys.push('kapl_active_session', 'kapl_active_user', 'kapl_ground_override', CF_SESSION_KEY);
      sessionStorage.removeItem('kapl_ground_override');
    }
    for (const k of exactKeys) {
      localStorage.removeItem(k);
    }

    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('sb-') || k.startsWith('kapl_team_meta_') || (!isCloudflareUpgrade && k.startsWith('kapl_profile_')))) {
        localStorage.removeItem(k);
      }
    }

    localStorage.setItem(BACKEND_DB_MARKER_KEY, BACKEND_DB_MARKER_VAL);
  } catch {
    // Ignore storage errors in private browsing mode
  }
}

clearLegacySupabaseCacheOnce();

function readStoredSession(): CloudflareSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CF_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CloudflareSession;
    if (!parsed?.access_token || parsed.provider !== 'cloudflare') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredSession(session: CloudflareSession | null) {
  if (typeof window === 'undefined') return;
  try {
    if (session) {
      const normalized: CloudflareSession = { ...session, provider: 'cloudflare' };
      localStorage.setItem(CF_SESSION_KEY, JSON.stringify(normalized));
      localStorage.setItem('kapl_active_session', JSON.stringify(normalized));
      localStorage.setItem('kapl_active_user', JSON.stringify(normalized.user));
    } else {
      localStorage.removeItem(CF_SESSION_KEY);
      localStorage.removeItem('kapl_active_session');
      localStorage.removeItem('kapl_active_user');
    }
  } catch {
    // Ignore storage quota errors
  }
}

function getAccessToken(): string | null {
  return readStoredSession()?.access_token || null;
}

async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {},
  timeoutMs = 12000
): Promise<{ ok: boolean; status: number; body: T | null; error: DbError | null }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const token = getAccessToken();
    const headers = new Headers(options.headers || {});
    if (!headers.has('Content-Type') && options.body !== undefined) {
      headers.set('Content-Type', 'application/json');
    }
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const res = await fetch(`${CLOUDFLARE_API_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const parsed = await res.json().catch(() => null);
    if (!res.ok) {
      const errObj = parsed?.error;
      const error: DbError = {
        message: typeof errObj === 'string' ? errObj : errObj?.message || `HTTP ${res.status}`,
        code: typeof errObj === 'object' ? errObj?.code : undefined,
        status: res.status,
      };
      return { ok: false, status: res.status, body: parsed, error };
    }
    return { ok: true, status: res.status, body: parsed, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return { ok: false, status: 0, body: null, error: { message } };
  } finally {
    clearTimeout(timer);
  }
}

// ============================================================================
// Query Builder
// ============================================================================

type Operation = 'select' | 'insert' | 'update' | 'upsert' | 'delete';

class CloudflareQueryBuilder<T = any> implements PromiseLike<DbResult<T>> {
  private op: Operation = 'select';
  private table: string;
  private selectCols = '*';
  private countMode: 'exact' | null = null;
  private headOnly = false;
  private payload: any = null;
  private filters: Array<{ op: 'eq' | 'neq' | 'gte' | 'lte'; col: string; val: string }> = [];
  private orderParam: string | null = null;
  private limitCount: number | null = null;
  private singleMode: 'single' | 'maybeSingle' | null = null;

  constructor(table: string) {
    this.table = table;
  }

  select(columns = '*', options?: { count?: 'exact'; head?: boolean }): this {
    this.selectCols = columns;
    if (options?.count === 'exact') this.countMode = 'exact';
    if (options?.head) this.headOnly = true;
    return this;
  }

  insert(values: any): this {
    this.op = 'insert';
    this.payload = values;
    return this;
  }

  update(values: any): this {
    this.op = 'update';
    this.payload = values;
    return this;
  }

  upsert(values: any): this {
    this.op = 'upsert';
    this.payload = values;
    return this;
  }

  delete(): this {
    this.op = 'delete';
    return this;
  }

  eq(col: string, val: unknown): this {
    this.filters.push({ op: 'eq', col, val: String(val ?? '') });
    return this;
  }

  neq(col: string, val: unknown): this {
    this.filters.push({ op: 'neq', col, val: String(val ?? '') });
    return this;
  }

  gte(col: string, val: unknown): this {
    this.filters.push({ op: 'gte', col, val: String(val ?? '') });
    return this;
  }

  lte(col: string, val: unknown): this {
    this.filters.push({ op: 'lte', col, val: String(val ?? '') });
    return this;
  }

  order(col: string, opts?: { ascending?: boolean }): this {
    this.orderParam = `${col}.${opts?.ascending === false ? 'desc' : 'asc'}`;
    return this;
  }

  limit(n: number): this {
    this.limitCount = n;
    return this;
  }

  single(): this {
    this.singleMode = 'single';
    return this;
  }

  maybeSingle(): this {
    this.singleMode = 'maybeSingle';
    return this;
  }

  private async execute(): Promise<DbResult<T>> {
    const params = new URLSearchParams();
    if (this.selectCols && this.selectCols !== '*') params.set('select', this.selectCols);
    if (this.countMode) params.set('count', this.countMode);
    if (this.headOnly) params.set('head', 'true');
    for (const f of this.filters) {
      params.set(`${f.op}.${f.col}`, f.val);
    }
    if (this.orderParam) params.set('order', this.orderParam);
    if (this.limitCount !== null) params.set('limit', String(this.limitCount));
    if (this.singleMode === 'single') params.set('single', 'true');
    if (this.singleMode === 'maybeSingle') params.set('maybeSingle', 'true');
    if (this.op === 'upsert') params.set('upsert', 'true');

    const qs = params.toString();
    const url = `/db/${encodeURIComponent(this.table)}${qs ? `?${qs}` : ''}`;

    const methodMap: Record<Operation, string> = {
      select: 'GET',
      insert: 'POST',
      upsert: 'POST',
      update: 'PATCH',
      delete: 'DELETE',
    };

    const headers: Record<string, string> = {};
    if (this.op === 'upsert') {
      headers['Prefer'] = 'resolution=merge-duplicates';
    }

    const res = await apiFetch<DbResult<T>>(url, {
      method: methodMap[this.op],
      headers,
      body: this.payload !== null ? JSON.stringify(this.payload) : undefined,
    });

    if (res.error) {
      return { data: null, error: res.error };
    }
    return {
      data: (res.body?.data ?? null) as T | null,
      error: res.body?.error ?? null,
      count: res.body?.count,
    };
  }

  then<TResult1 = DbResult<T>, TResult2 = never>(
    onfulfilled?: ((value: DbResult<T>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

// ============================================================================
// Realtime WebSocket Client (Durable Object LiveSyncHub)
// ============================================================================

interface PostgresChangesHandler {
  kind: 'postgres_changes';
  table: string;
  event: string;
  callback: (payload: { eventType: string; new: any; old: any; table: string }) => void;
}

interface BroadcastHandler {
  kind: 'broadcast';
  event: string;
  callback: (envelope: { event: string; payload: any }) => void;
}

interface StatusHandler {
  kind: 'status';
  callback: (status: string) => void;
}

type ChannelListener = PostgresChangesHandler | BroadcastHandler | StatusHandler;

class CloudflareChannel {
  readonly name: string;
  readonly selfBroadcast: boolean;
  listeners: ChannelListener[] = [];
  subscribeCallbacks: Array<(status: string) => void> = [];
  state: 'closed' | 'joining' | 'joined' = 'closed';

  constructor(name: string, opts?: { config?: { broadcast?: { self?: boolean } } }) {
    this.name = name;
    this.selfBroadcast = Boolean(opts?.config?.broadcast?.self);
  }

  on(
    type: 'postgres_changes' | 'broadcast' | 'status',
    filterOrCb: any,
    cb?: (payload: any) => void
  ): this {
    if (type === 'status' && typeof filterOrCb === 'function') {
      this.listeners.push({ kind: 'status', callback: filterOrCb });
    } else if (type === 'postgres_changes' && typeof cb === 'function') {
      this.listeners.push({
        kind: 'postgres_changes',
        table: filterOrCb?.table || '*',
        event: filterOrCb?.event || '*',
        callback: cb,
      });
    } else if (type === 'broadcast' && typeof cb === 'function') {
      this.listeners.push({
        kind: 'broadcast',
        event: filterOrCb?.event || '*',
        callback: cb,
      });
    }
    return this;
  }

  subscribe(statusCb?: (status: string) => void): this {
    if (statusCb) {
      this.subscribeCallbacks.push(statusCb);
    }
    realtimeManager.registerChannel(this);
    return this;
  }

  async send(msg: { type: 'broadcast'; event: string; payload: any }): Promise<'ok' | 'error'> {
    if (msg.type !== 'broadcast') return 'ok';
    if (this.selfBroadcast) {
      realtimeManager.dispatchLocalBroadcast(this.name, msg.event, msg.payload);
    }
    const sentViaWs = realtimeManager.sendFrame({
      type: 'broadcast',
      channel: this.name,
      event: msg.event,
      payload: msg.payload,
    });
    if (sentViaWs) return 'ok';

    // HTTP fallback if WebSocket is still connecting
    if (getAccessToken()) {
      const res = await apiFetch('/realtime/broadcast', {
        method: 'POST',
        body: JSON.stringify({
          channel: this.name,
          event: msg.event,
          payload: msg.payload,
        }),
      });
      return res.ok ? 'ok' : 'error';
    }
    return 'error';
  }

  notifyStatus(status: string) {
    this.state = status === 'SUBSCRIBED' ? 'joined' : status === 'CLOSED' ? 'closed' : 'joining';
    for (const cb of this.subscribeCallbacks) {
      try { cb(status); } catch {}
    }
    for (const listener of this.listeners) {
      if (listener.kind === 'status') {
        try { listener.callback(status); } catch {}
      }
    }
  }
}

class RealtimeManager {
  private ws: WebSocket | null = null;
  private channels = new Set<CloudflareChannel>();
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectDelay = 1200;

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  registerChannel(channel: CloudflareChannel) {
    this.channels.add(channel);
    if (this.isConnected()) {
      channel.notifyStatus('SUBSCRIBED');
    } else {
      channel.notifyStatus('JOINING');
      this.ensureSocket();
    }
  }

  removeChannel(channel: CloudflareChannel) {
    channel.notifyStatus('CLOSED');
    this.channels.delete(channel);
    if (this.channels.size === 0) {
      this.teardown();
    }
  }

  sendFrame(obj: Record<string, unknown>): boolean {
    if (!this.isConnected() || !this.ws) return false;
    try {
      this.ws.send(JSON.stringify(obj));
      return true;
    } catch {
      return false;
    }
  }

  dispatchLocalBroadcast(channelName: string, event: string, payload: any) {
    for (const ch of this.channels) {
      if (ch.name !== channelName) continue;
      for (const listener of ch.listeners) {
        if (listener.kind === 'broadcast' && (listener.event === '*' || listener.event === event)) {
          try { listener.callback({ event, payload }); } catch {}
        }
      }
    }
  }

  private ensureSocket() {
    if (typeof window === 'undefined' || typeof WebSocket === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    const wsUrl = CLOUDFLARE_API_URL.replace(/^http/, 'ws') + '/realtime';
    try {
      const socket = new WebSocket(wsUrl);
      this.ws = socket;

      socket.onopen = () => {
        this.reconnectDelay = 1200;
        for (const ch of this.channels) {
          ch.notifyStatus('SUBSCRIBED');
        }
        if (this.pingTimer) clearInterval(this.pingTimer);
        this.pingTimer = setInterval(() => {
          if (this.ws?.readyState === WebSocket.OPEN) {
            try { this.ws.send('ping'); } catch {}
          }
        }, 25000);
      };

      socket.onmessage = (event) => {
        if (typeof event.data !== 'string' || event.data === 'pong') return;
        try {
          const msg = JSON.parse(event.data);
          if (msg?.type === 'db_change' && msg.table) {
            for (const ch of this.channels) {
              for (const listener of ch.listeners) {
                if (
                  listener.kind === 'postgres_changes' &&
                  (listener.table === '*' || listener.table === msg.table) &&
                  (listener.event === '*' || listener.event === msg.eventType)
                ) {
                  try {
                    listener.callback({
                      eventType: msg.eventType,
                      table: msg.table,
                      new: msg.new ?? null,
                      old: msg.old ?? null,
                    });
                  } catch {}
                }
              }
            }
          } else if (msg?.type === 'broadcast' && msg.channel && msg.event) {
            this.dispatchLocalBroadcast(msg.channel, msg.event, msg.payload);
          }
        } catch {
          // Ignore invalid JSON frames
        }
      };

      socket.onclose = () => {
        this.ws = null;
        if (this.pingTimer) {
          clearInterval(this.pingTimer);
          this.pingTimer = null;
        }
        for (const ch of this.channels) {
          ch.notifyStatus('CLOSED');
        }
        if (this.channels.size > 0 && !this.reconnectTimer) {
          const delay = this.reconnectDelay;
          this.reconnectDelay = Math.min(delay * 1.5, 10000);
          this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            this.ensureSocket();
          }, delay);
        }
      };

      socket.onerror = () => {
        try { socket.close(); } catch {}
      };
    } catch {
      // Fallback polling remains active in hooks
    }
  }

  private teardown() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      try { this.ws.close(); } catch {}
      this.ws = null;
    }
  }
}

const realtimeManager = new RealtimeManager();

// ============================================================================
// Authentication Client
// ============================================================================

type AuthChangeCallback = (event: string, session: CloudflareSession | null) => void;
const authListeners = new Set<AuthChangeCallback>();

function emitAuthChange(event: string, session: CloudflareSession | null) {
  for (const listener of authListeners) {
    try {
      listener(event, session);
    } catch {
      // Isolate callback errors
    }
  }
}

const auth = {
  async getSession(): Promise<{ data: { session: CloudflareSession | null }; error: DbError | null }> {
    const cached = readStoredSession();
    if (!cached) {
      return { data: { session: null }, error: null };
    }
    const res = await apiFetch<{ user: CloudflareUser; session: CloudflareSession }>('/auth/session', {
      method: 'GET',
    });
    if (res.ok && res.body?.session) {
      writeStoredSession(res.body.session);
      return { data: { session: res.body.session }, error: null };
    }
    if (res.status === 401 || res.status === 403) {
      writeStoredSession(null);
      return { data: { session: null }, error: null };
    }
    // Network offline fallback if token hasn't expired
    const nowSec = Math.floor(Date.now() / 1000);
    if (cached.expires_at > nowSec) {
      return { data: { session: cached }, error: null };
    }
    return { data: { session: null }, error: res.error };
  },

  onAuthStateChange(callback: AuthChangeCallback) {
    authListeners.add(callback);
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            authListeners.delete(callback);
          },
        },
      },
    };
  },

  async signInWithPassword({ email, password }: { email: string; password: string }) {
    const res = await apiFetch<{ user: CloudflareUser; session: CloudflareSession }>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok || !res.body?.session) {
      return { data: { user: null, session: null }, error: res.error || { message: 'Sign in failed' } };
    }
    writeStoredSession(res.body.session);
    emitAuthChange('SIGNED_IN', res.body.session);
    return { data: { user: res.body.user, session: res.body.session }, error: null };
  },

  async signUp({ email, password, options }: { email: string; password: string; options?: { data?: Record<string, any> } }) {
    const res = await apiFetch<{ user: CloudflareUser; session: CloudflareSession }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, data: options?.data || {} }),
    });
    if (!res.ok || !res.body?.session) {
      return { data: { user: null, session: null }, error: res.error || { message: 'Sign up failed' } };
    }
    writeStoredSession(res.body.session);
    emitAuthChange('SIGNED_IN', res.body.session);
    return { data: { user: res.body.user, session: res.body.session }, error: null };
  },

  async groundUnlock(pin: string) {
    const res = await apiFetch<{ user: CloudflareUser; session: CloudflareSession }>('/auth/ground-unlock', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    });
    if (!res.ok || !res.body?.session) {
      return { data: { user: null, session: null }, error: res.error || { message: 'Invalid passcode' } };
    }
    writeStoredSession(res.body.session);
    emitAuthChange('SIGNED_IN', res.body.session);
    return { data: { user: res.body.user, session: res.body.session }, error: null };
  },

  async updateUser(attrs: { data?: Record<string, any>; password?: string }) {
    const res = await apiFetch<{ user: CloudflareUser; session: CloudflareSession }>('/auth/user', {
      method: 'PATCH',
      body: JSON.stringify(attrs),
    });
    if (!res.ok || !res.body?.user) {
      return { data: { user: null }, error: res.error || { message: 'Failed to update user' } };
    }
    if (res.body.session) {
      writeStoredSession(res.body.session);
      emitAuthChange('USER_UPDATED', res.body.session);
    }
    return { data: { user: res.body.user }, error: null };
  },

  async signInWithOAuth(_opts?: unknown) {
    return {
      data: { provider: null, url: null },
      error: { message: 'Google OAuth is not configured on Cloudflare backend. Please sign in with email and password.' },
    };
  },

  async signOut() {
    await apiFetch('/auth/signout', { method: 'POST' });
    writeStoredSession(null);
    emitAuthChange('SIGNED_OUT', null);
    return { error: null };
  },
};

export const cloudflare = {
  from<T = any>(table: string) {
    return new CloudflareQueryBuilder<T>(table);
  },

  async rpc<T = any>(fnName: string, args: Record<string, unknown> = {}): Promise<DbResult<T>> {
    const res = await apiFetch<DbResult<T>>(`/rpc/${encodeURIComponent(fnName)}`, {
      method: 'POST',
      body: JSON.stringify(args),
    });
    if (res.error) {
      return { data: null, error: res.error };
    }
    return { data: (res.body?.data ?? null) as T | null, error: res.body?.error ?? null };
  },

  channel(name: string, opts?: { config?: { broadcast?: { self?: boolean } } }) {
    return new CloudflareChannel(name, opts);
  },

  removeChannel(channel: CloudflareChannel) {
    realtimeManager.removeChannel(channel);
  },

  realtime: {
    isConnected: () => realtimeManager.isConnected(),
  },

  auth,
};
