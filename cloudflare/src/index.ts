import { DurableObject } from "cloudflare:workers";

export interface Env {
  DB: D1Database;
  LIVE_HUB: DurableObjectNamespace<LiveSyncHub>;
  JWT_SECRET: string;
  GROUND_ACCESS_PINS?: string;
  ENVIRONMENT?: string;
}

interface AuthClaims {
  sub: string;
  email: string;
  role: string;
  roles: string[];
  isGroundOverride?: boolean;
  exp: number;
  iat: number;
}

interface TableDef {
  columns: readonly string[];
  jsonColumns: readonly string[];
  hasUpdatedAt: boolean;
  hasId: boolean;
}

const MAIN_ADMIN_EMAIL = "rohit.doshi2007@gmail.com";
const WARRIORS_OWNER_EMAIL = "rohitdoshicolg@gmail.com";

const ADMIN_ROLES = new Set(["admin", "co_admin"]);
const SCORER_ROLES = new Set(["admin", "co_admin", "primary_scorer", "secondary_scorer"]);
const STAFF_ROLES = new Set(["admin", "co_admin", "primary_scorer", "secondary_scorer", "owner"]);
const ROLE_PRIORITY = [
  "admin",
  "co_admin",
  "primary_scorer",
  "secondary_scorer",
  "owner",
  "captain",
  "player",
  "user",
] as const;

const TABLE_DEFS: Record<string, TableDef> = {
  tournaments: {
    columns: ["id", "name", "category", "edition", "status", "rules", "created_at", "updated_at"],
    jsonColumns: ["rules"],
    hasUpdatedAt: true,
    hasId: true,
  },
  teams: {
    columns: [
      "id",
      "name",
      "group",
      "primary_color",
      "logo",
      "players",
      "initial_purse",
      "remaining_purse",
      "max_squad_size",
      "player_count",
      "captain_name",
      "captain_player_id",
      "captain_user_id",
      "owner_name",
      "owner_email",
      "owner_user_id",
      "tournament_id",
      "created_at",
      "updated_at",
    ],
    jsonColumns: ["players"],
    hasUpdatedAt: true,
    hasId: true,
  },
  players: {
    columns: [
      "id",
      "user_id",
      "tournament_id",
      "team_id",
      "name",
      "role",
      "batting_style",
      "bowling_style",
      "jersey_number",
      "mobile_number",
      "photo_url",
      "base_price",
      "sold_price",
      "auction_status",
      "created_at",
      "updated_at",
    ],
    jsonColumns: [],
    hasUpdatedAt: true,
    hasId: true,
  },
  match_state: {
    columns: ["id", "tournament_id", "current_match", "last_action", "updated_at"],
    jsonColumns: ["current_match", "last_action"],
    hasUpdatedAt: true,
    hasId: true,
  },
  secondary_match_state: {
    columns: ["id", "current_match", "last_action", "updated_at"],
    jsonColumns: ["current_match", "last_action"],
    hasUpdatedAt: true,
    hasId: true,
  },
  match_history: {
    columns: [
      "id",
      "tournament_id",
      "group",
      "team1_id",
      "team2_id",
      "innings1",
      "innings2",
      "current_innings",
      "status",
      "winner",
      "match_type",
      "created_at",
    ],
    jsonColumns: ["innings1", "innings2"],
    hasUpdatedAt: false,
    hasId: true,
  },
  tournament_state: {
    columns: [
      "id",
      "qualified_a1",
      "qualified_a2",
      "qualified_b1",
      "qualified_b2",
      "sf1_winner",
      "sf2_winner",
      "final_winner",
      "updated_at",
    ],
    jsonColumns: [],
    hasUpdatedAt: true,
    hasId: true,
  },
  user_roles: {
    columns: ["id", "user_id", "email", "role", "title", "team_id", "team_name", "assigned_by", "created_at"],
    jsonColumns: [],
    hasUpdatedAt: false,
    hasId: true,
  },
  audit_logs: {
    columns: ["id", "action", "user_id", "details", "user_agent", "created_at"],
    jsonColumns: ["details"],
    hasUpdatedAt: false,
    hasId: true,
  },
  backups: {
    columns: ["id", "backup_name", "backup_type", "backup_size", "status", "created_by", "created_at", "completed_at"],
    jsonColumns: [],
    hasUpdatedAt: false,
    hasId: true,
  },
  player_sales: {
    columns: ["id", "player_id", "team_id", "sold_price", "tournament_id", "created_at"],
    jsonColumns: [],
    hasUpdatedAt: false,
    hasId: true,
  },
};

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Prefer, x-client-info",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...CORS_HEADERS,
    },
  });
}

function apiError(message: string, status = 400, code?: string): Response {
  return json({ error: { message, code } }, status);
}

function quoteIdent(ident: string): string {
  return `"${ident}"`;
}

function toSqlValue(value: unknown, isJsonCol: boolean): string | number | null {
  if (value === undefined || value === null) return null;
  if (isJsonCol) {
    return typeof value === "string" ? value : JSON.stringify(value);
  }
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number" || typeof value === "string") return value;
  return JSON.stringify(value);
}

function hydrateRow(row: Record<string, unknown>, def: TableDef): Record<string, unknown> {
  const out: Record<string, unknown> = { ...row };
  for (const col of def.jsonColumns) {
    const val = out[col];
    if (typeof val === "string") {
      try {
        out[col] = JSON.parse(val);
      } catch {
        // leave string as-is if already plain text
      }
    }
  }
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iterations = 100000;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256
  );
  return `pbkdf2:${iterations}:${bytesToHex(salt)}:${bytesToHex(new Uint8Array(bits))}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(":");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = parseInt(parts[1], 10);
  if (!Number.isFinite(iterations) || iterations < 10000) return false;
  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256
  );
  return timingSafeEqualBytes(new Uint8Array(bits), expected);
}

async function importJwtKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

async function signJwt(claims: Omit<AuthClaims, "iat" | "exp">, secret: string, ttlSeconds = 60 * 60 * 24 * 30): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const fullClaims: AuthClaims = {
    ...claims,
    iat: now,
    exp: now + ttlSeconds,
  };
  const headerB64 = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadB64 = base64UrlEncode(JSON.stringify(fullClaims));
  const signingInput = `${headerB64}.${payloadB64}`;
  const key = await importJwtKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signingInput));
  return `${signingInput}.${base64UrlEncode(new Uint8Array(sig))}`;
}

async function verifyJwt(token: string, secret: string): Promise<AuthClaims | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const signingInput = `${parts[0]}.${parts[1]}`;
    const sigBytes = base64UrlDecode(parts[2]);
    const key = await importJwtKey(secret);
    const valid = await crypto.subtle.verify("HMAC", key, sigBytes, new TextEncoder().encode(signingInput));
    if (!valid) return null;
    const claims = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1]))) as AuthClaims;
    if (!claims.exp || claims.exp < Math.floor(Date.now() / 1000)) return null;
    return claims;
  } catch {
    return null;
  }
}

async function getAuthContext(request: Request, env: Env): Promise<AuthClaims | null> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token || !env.JWT_SECRET) return null;
  return verifyJwt(token, env.JWT_SECRET);
}

async function resolveUserRoles(db: D1Database, userId: string, email: string): Promise<{ primaryRole: string; roles: string[] }> {
  const cleanEmail = email.toLowerCase().trim();
  const rowsRes = await db
    .prepare("SELECT role FROM user_roles WHERE user_id = ? OR LOWER(email) = ?")
    .bind(userId, cleanEmail)
    .all<{ role: string }>();

  const roleSet = new Set<string>();
  for (const row of rowsRes.results || []) {
    if (row.role) roleSet.add(row.role);
  }
  if (cleanEmail === MAIN_ADMIN_EMAIL) roleSet.add("admin");
  if (cleanEmail === WARRIORS_OWNER_EMAIL) roleSet.add("owner");
  if (roleSet.size === 0) roleSet.add("player");

  const roles = Array.from(roleSet);
  const primaryRole = ROLE_PRIORITY.find((r) => roleSet.has(r)) || roles[0] || "player";
  return { primaryRole, roles };
}

function buildAuthResponse(
  userRow: { id: string; email: string; name: string | null; user_metadata: string; created_at: string; updated_at: string },
  primaryRole: string,
  roles: string[],
  token: string
) {
  let metadata: Record<string, unknown> = {};
  try {
    metadata = JSON.parse(userRow.user_metadata || "{}");
  } catch {}
  const nowSec = Math.floor(Date.now() / 1000);
  const user = {
    id: userRow.id,
    email: userRow.email,
    email_confirmed_at: userRow.created_at,
    aud: "authenticated",
    role: "authenticated",
    app_metadata: { provider: "cloudflare", app_role: primaryRole, roles },
    user_metadata: { ...metadata, name: metadata.name || userRow.name || userRow.email.split("@")[0] },
    created_at: userRow.created_at,
    updated_at: userRow.updated_at,
  };
  const session = {
    provider: "cloudflare",
    access_token: token,
    refresh_token: token,
    expires_in: 60 * 60 * 24 * 30,
    expires_at: nowSec + 60 * 60 * 24 * 30,
    token_type: "bearer",
    user,
  };
  return { user, session, role: primaryRole, roles };
}

function buildWhereClause(def: TableDef, params: URLSearchParams): { sql: string; bindings: (string | number)[] } {
  const clauses: string[] = [];
  const bindings: (string | number)[] = [];

  for (const [key, value] of params.entries()) {
    let op: string | null = null;
    let col: string | null = null;

    if (key.startsWith("eq.")) {
      op = "=";
      col = key.slice(3);
    } else if (key.startsWith("neq.")) {
      op = "!=";
      col = key.slice(4);
    } else if (key.startsWith("gte.")) {
      op = ">=";
      col = key.slice(4);
    } else if (key.startsWith("lte.")) {
      op = "<=";
      col = key.slice(4);
    }

    if (!op || !col || !def.columns.includes(col)) continue;
    clauses.push(`${quoteIdent(col)} ${op} ?`);
    bindings.push(value);
  }

  return {
    sql: clauses.length > 0 ? ` WHERE ${clauses.join(" AND ")}` : "",
    bindings,
  };
}

function hasAnyRole(claims: AuthClaims | null, allowed: Set<string>): boolean {
  if (!claims) return false;
  if (claims.isGroundOverride) return true;
  if (allowed.has(claims.role)) return true;
  return claims.roles.some((r) => allowed.has(r));
}

async function publishRealtimeEvents(env: Env, events: Array<Record<string, unknown>>): Promise<void> {
  if (events.length === 0) return;
  try {
    const stub = env.LIVE_HUB.getByName("kapl-global");
    await stub.publishBatch(events.map((ev) => JSON.stringify(ev)));
  } catch (err) {
    console.error(JSON.stringify({ message: "realtime publish error", error: err instanceof Error ? err.message : String(err) }));
  }
}

export class LiveSyncHub extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket upgrade", { status: 426 });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  async publishBatch(messages: string[]): Promise<void> {
    const sockets = this.ctx.getWebSockets();
    for (const msg of messages) {
      for (const ws of sockets) {
        try {
          ws.send(msg);
        } catch {
          // Ignore closing/disconnected sockets
        }
      }
    }
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== "string") return;
    if (message === "ping") {
      ws.send("pong");
      return;
    }
    if (message.length > 512_000) return;
    try {
      const parsed = JSON.parse(message) as Record<string, unknown>;
      if (parsed && parsed.type === "broadcast") {
        const serialized = JSON.stringify(parsed);
        for (const sock of this.ctx.getWebSockets()) {
          try {
            sock.send(serialized);
          } catch {
            // Ignore closed socket
          }
        }
      }
    } catch {
      // Ignore malformed JSON frames
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string): Promise<void> {
    if (code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code)) {
      ws.close(code, reason);
    } else {
      ws.close();
    }
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    try {
      ws.close(1011, "WebSocket error");
    } catch {
      // Ignore already closed socket
    }
  }
}

async function handleAuth(request: Request, env: Env, pathname: string): Promise<Response> {
  if (pathname === "/auth/signup" && request.method === "POST") {
    const body = await request.json<{ email?: string; password?: string; data?: Record<string, unknown> }>().catch(() => null);
    const email = body?.email?.trim().toLowerCase();
    const password = body?.password || "";
    if (!email || !email.includes("@")) return apiError("Please enter a valid email address", 400);
    if (password.length < 8) return apiError("Password must be at least 8 characters", 400);

    const existing = await env.DB.prepare("SELECT id FROM users WHERE LOWER(email) = ?").bind(email).first();
    if (existing) {
      return apiError("This email is already registered. Please sign in instead.", 409, "user_already_exists");
    }

    const now = new Date().toISOString();
    const userId = crypto.randomUUID();
    const passwordHash = await hashPassword(password);
    const metadata = body?.data || {};
    const displayName = typeof metadata.name === "string" && metadata.name.trim()
      ? metadata.name.trim()
      : email.split("@")[0];

    await env.DB.prepare(
      "INSERT INTO users (id, email, password_hash, name, user_metadata, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).bind(userId, email, passwordHash, displayName, JSON.stringify(metadata), now, now).run();

    // Link pre-assigned email roles or assign default role
    await env.DB.prepare("UPDATE user_roles SET user_id = ? WHERE LOWER(email) = ? AND user_id IS NULL").bind(userId, email).run();
    const existingRoles = await env.DB.prepare("SELECT id, role FROM user_roles WHERE user_id = ? OR LOWER(email) = ?").bind(userId, email).all();
    if (!existingRoles.results || existingRoles.results.length === 0) {
      const defaultRole = email === MAIN_ADMIN_EMAIL
        ? "admin"
        : email === WARRIORS_OWNER_EMAIL
        ? "owner"
        : (typeof metadata.account_type === "string" && metadata.account_type === "owner")
        ? "owner"
        : "player";
      await env.DB.prepare(
        "INSERT INTO user_roles (id, user_id, email, role, created_at) VALUES (?, ?, ?, ?, ?)"
      ).bind(crypto.randomUUID(), userId, email, defaultRole, now).run();
    }

    const { primaryRole, roles } = await resolveUserRoles(env.DB, userId, email);
    const token = await signJwt({ sub: userId, email, role: primaryRole, roles }, env.JWT_SECRET);
    const userRow = { id: userId, email, name: displayName, user_metadata: JSON.stringify(metadata), created_at: now, updated_at: now };
    return json(buildAuthResponse(userRow, primaryRole, roles, token), 201);
  }

  if (pathname === "/auth/signin" && request.method === "POST") {
    const body = await request.json<{ email?: string; password?: string }>().catch(() => null);
    const email = body?.email?.trim().toLowerCase();
    const password = body?.password || "";
    if (!email || !password) return apiError("Invalid login credentials", 401);

    const userRow = await env.DB.prepare(
      "SELECT id, email, password_hash, name, user_metadata, created_at, updated_at FROM users WHERE LOWER(email) = ?"
    ).bind(email).first<{ id: string; email: string; password_hash: string; name: string | null; user_metadata: string; created_at: string; updated_at: string }>();

    if (!userRow || !(await verifyPassword(password, userRow.password_hash))) {
      return apiError("Invalid login credentials", 401);
    }

    await env.DB.prepare("UPDATE user_roles SET user_id = ? WHERE LOWER(email) = ? AND user_id IS NULL").bind(userRow.id, email).run();
    const { primaryRole, roles } = await resolveUserRoles(env.DB, userRow.id, email);
    const token = await signJwt({ sub: userRow.id, email: userRow.email, role: primaryRole, roles }, env.JWT_SECRET);
    return json(buildAuthResponse(userRow, primaryRole, roles, token));
  }

  if (pathname === "/auth/ground-unlock" && request.method === "POST") {
    const body = await request.json<{ pin?: string }>().catch(() => null);
    const submittedPin = body?.pin?.trim().toLowerCase() || "";
    const configuredPins = (env.GROUND_ACCESS_PINS || "").split(",").map((p) => p.trim().toLowerCase()).filter(Boolean);

    const enc = new TextEncoder();
    const submittedBytes = enc.encode(submittedPin);
    const matched = submittedPin.length > 0 && configuredPins.some((pin) => {
      const pinBytes = enc.encode(pin);
      return pinBytes.length === submittedBytes.length && timingSafeEqualBytes(pinBytes, submittedBytes);
    });
    if (!matched) {
      return apiError("Invalid passcode. Contact Rohit Doshi for ground access.", 401);
    }

    const now = new Date().toISOString();
    const userId = "ground-official";
    const email = "ground-official@kapl.local";
    const roles = ["admin"];
    const token = await signJwt({ sub: userId, email, role: "admin", roles, isGroundOverride: true }, env.JWT_SECRET, 60 * 60 * 24);
    const userRow = {
      id: userId,
      email,
      name: "Ground Official",
      user_metadata: JSON.stringify({ name: "Ground Official", is_ground_override: true }),
      created_at: now,
      updated_at: now,
    };
    return json(buildAuthResponse(userRow, "admin", roles, token));
  }

  if (pathname === "/auth/session" && request.method === "GET") {
    const claims = await getAuthContext(request, env);
    if (!claims) return apiError("Unauthorized", 401);

    if (claims.isGroundOverride) {
      const now = new Date().toISOString();
      const userRow = {
        id: claims.sub,
        email: claims.email,
        name: "Ground Official",
        user_metadata: JSON.stringify({ name: "Ground Official", is_ground_override: true }),
        created_at: now,
        updated_at: now,
      };
      return json(buildAuthResponse(userRow, "admin", ["admin"], request.headers.get("Authorization")!.slice(7)));
    }

    const userRow = await env.DB.prepare(
      "SELECT id, email, name, user_metadata, created_at, updated_at FROM users WHERE id = ?"
    ).bind(claims.sub).first<{ id: string; email: string; name: string | null; user_metadata: string; created_at: string; updated_at: string }>();
    if (!userRow) return apiError("Session invalid", 401);

    const { primaryRole, roles } = await resolveUserRoles(env.DB, userRow.id, userRow.email);
    return json(buildAuthResponse(userRow, primaryRole, roles, request.headers.get("Authorization")!.slice(7)));
  }

  if (pathname === "/auth/user" && (request.method === "PATCH" || request.method === "PUT")) {
    const claims = await getAuthContext(request, env);
    if (!claims || claims.isGroundOverride) return apiError("Unauthorized", 401);

    const body = await request.json<{ data?: Record<string, unknown>; password?: string }>().catch(() => null);
    const existing = await env.DB.prepare(
      "SELECT id, email, name, user_metadata, password_hash, created_at, updated_at FROM users WHERE id = ?"
    ).bind(claims.sub).first<{ id: string; email: string; name: string | null; user_metadata: string; password_hash: string; created_at: string; updated_at: string }>();
    if (!existing) return apiError("User not found", 404);

    const now = new Date().toISOString();
    let mergedMeta: Record<string, unknown> = {};
    try {
      mergedMeta = JSON.parse(existing.user_metadata || "{}");
    } catch {}
    if (body?.data && typeof body.data === "object") {
      mergedMeta = { ...mergedMeta, ...body.data };
    }
    const nextName = typeof body?.data?.name === "string" ? body.data.name : existing.name;
    let nextPasswordHash = existing.password_hash;
    if (body?.password) {
      if (body.password.length < 8) return apiError("Password must be at least 8 characters", 400);
      nextPasswordHash = await hashPassword(body.password);
    }

    await env.DB.prepare(
      "UPDATE users SET name = ?, user_metadata = ?, password_hash = ?, updated_at = ? WHERE id = ?"
    ).bind(nextName, JSON.stringify(mergedMeta), nextPasswordHash, now, existing.id).run();

    const { primaryRole, roles } = await resolveUserRoles(env.DB, existing.id, existing.email);
    const updatedRow = {
      id: existing.id,
      email: existing.email,
      name: nextName,
      user_metadata: JSON.stringify(mergedMeta),
      created_at: existing.created_at,
      updated_at: now,
    };
    return json(buildAuthResponse(updatedRow, primaryRole, roles, request.headers.get("Authorization")!.slice(7)));
  }

  if (pathname === "/auth/signout" && request.method === "POST") {
    return json({ success: true });
  }

  return apiError("Auth endpoint not found", 404);
}

async function handleRpc(request: Request, env: Env, ctx: ExecutionContext, rpcName: string): Promise<Response> {
  const body = await request.json<Record<string, unknown>>().catch(() => ({}));
  const claims = await getAuthContext(request, env);

  if (rpcName === "get_my_private_player_profile") {
    if (!claims) return apiError("Unauthorized", 401);
    const row = await env.DB.prepare("SELECT * FROM players WHERE user_id = ? LIMIT 1").bind(claims.sub).first();
    return json({ data: row || null, error: null });
  }

  if (rpcName === "register_new_player") {
    if (!claims) return apiError("Unauthorized", 401);
    const pId = typeof body.p_id === "string" && body.p_id.trim() ? body.p_id.trim() : crypto.randomUUID();
    const pUserId = typeof body.p_user_id === "string" ? body.p_user_id : (claims.isGroundOverride ? null : claims.sub);
    if (!hasAnyRole(claims, STAFF_ROLES) && pUserId !== claims.sub) {
      return apiError("Forbidden", 403);
    }

    const now = new Date().toISOString();
    const res = await env.DB.prepare(
      `INSERT INTO players (
        id, user_id, name, role, batting_style, bowling_style, jersey_number,
        mobile_number, photo_url, tournament_id, base_price, auction_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        role = excluded.role,
        batting_style = excluded.batting_style,
        bowling_style = excluded.bowling_style,
        jersey_number = excluded.jersey_number,
        mobile_number = excluded.mobile_number,
        photo_url = excluded.photo_url,
        tournament_id = excluded.tournament_id,
        updated_at = excluded.updated_at
      RETURNING *`
    ).bind(
      pId,
      pUserId || null,
      String(body.p_name || "Player"),
      String(body.p_role || "all_rounder"),
      typeof body.p_batting_style === "string" ? body.p_batting_style : null,
      typeof body.p_bowling_style === "string" ? body.p_bowling_style : null,
      body.p_jersey_number ?? null,
      typeof body.p_mobile_number === "string" ? body.p_mobile_number : null,
      typeof body.p_photo_url === "string" ? body.p_photo_url : null,
      typeof body.p_tournament_id === "string" ? body.p_tournament_id : "kapl-3-mens",
      typeof body.p_base_price === "number" ? body.p_base_price : 100,
      now,
      now
    ).first();

    if (res) {
      ctx.waitUntil(publishRealtimeEvents(env, [{ type: "db_change", table: "players", eventType: "INSERT", new: res }]));
    }
    return json({ data: res || null, error: null });
  }

  if (rpcName === "delete_player_by_id") {
    if (!hasAnyRole(claims, ADMIN_ROLES)) return apiError("Forbidden", 403);
    const pId = typeof body.p_id === "string" ? body.p_id : "";
    if (!pId) return apiError("Missing p_id", 400);

    const existing = await env.DB.prepare("SELECT * FROM players WHERE id = ?").bind(pId).first();
    await env.DB.prepare("DELETE FROM players WHERE id = ?").bind(pId).run();

    // Remove from any team squad JSON cleanly
    const teamsRes = await env.DB.prepare("SELECT * FROM teams").all<Record<string, unknown>>();
    const now = new Date().toISOString();
    const changedTeams: Record<string, unknown>[] = [];
    for (const team of teamsRes.results || []) {
      let roster: Array<{ id: string; soldPrice?: number | null }> = [];
      try {
        roster = typeof team.players === "string" ? JSON.parse(team.players) : [];
      } catch {}
      const target = roster.find((p) => p.id === pId);
      if (target) {
        const nextRoster = roster.filter((p) => p.id !== pId);
        const refund = Number(target.soldPrice || 0);
        const nextPurse = Number(team.remaining_purse ?? 10000) + refund;
        const updatedTeam = await env.DB.prepare(
          "UPDATE teams SET players = ?, player_count = ?, remaining_purse = ?, updated_at = ? WHERE id = ? RETURNING *"
        ).bind(JSON.stringify(nextRoster), nextRoster.length, nextPurse, now, String(team.id)).first();
        if (updatedTeam) changedTeams.push(hydrateRow(updatedTeam, TABLE_DEFS.teams));
      }
    }

    const events: Array<Record<string, unknown>> = [
      { type: "db_change", table: "players", eventType: "DELETE", old: existing || { id: pId } },
      ...changedTeams.map((t) => ({ type: "db_change", table: "teams", eventType: "UPDATE", new: t })),
    ];
    ctx.waitUntil(publishRealtimeEvents(env, events));
    return json({ data: null, error: null });
  }

  if (rpcName === "reset_all_players_and_teams") {
    if (!hasAnyRole(claims, ADMIN_ROLES)) return apiError("Forbidden", 403);
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare("DELETE FROM players"),
      env.DB.prepare("DELETE FROM match_history"),
      env.DB.prepare(
        "UPDATE teams SET players = '[]', player_count = 0, remaining_purse = initial_purse, captain_name = NULL, captain_player_id = NULL, updated_at = ?"
      ).bind(now),
      env.DB.prepare("UPDATE match_state SET current_match = NULL, last_action = NULL, updated_at = ?").bind(now),
      env.DB.prepare("UPDATE secondary_match_state SET current_match = NULL, last_action = NULL, updated_at = ?").bind(now),
      env.DB.prepare(
        "UPDATE tournament_state SET qualified_a1 = NULL, qualified_a2 = NULL, qualified_b1 = NULL, qualified_b2 = NULL, sf1_winner = NULL, sf2_winner = NULL, final_winner = NULL, updated_at = ?"
      ).bind(now),
    ]);

    ctx.waitUntil(
      publishRealtimeEvents(env, [
        { type: "broadcast", channel: "kapl-live-match-sync", event: "system_reset_all_players", payload: { timestamp: Date.now() } },
      ])
    );
    return json({ data: null, error: null });
  }

  return apiError(`Unknown RPC: ${rpcName}`, 404);
}

function canWriteTable(table: string, method: string, claims: AuthClaims | null): boolean {
  if (!claims) return false;
  if (table === "user_roles") return hasAnyRole(claims, ADMIN_ROLES);
  if (table === "audit_logs") return method === "POST" ? true : hasAnyRole(claims, ADMIN_ROLES);
  if (table === "secondary_match_state") return hasAnyRole(claims, SCORER_ROLES);
  if (table === "players" && method === "DELETE") return hasAnyRole(claims, ADMIN_ROLES);
  if (table === "players") return hasAnyRole(claims, STAFF_ROLES) || Boolean(claims.sub);
  return hasAnyRole(claims, STAFF_ROLES);
}

async function handleDb(request: Request, env: Env, ctx: ExecutionContext, table: string): Promise<Response> {
  const def = TABLE_DEFS[table];
  if (!def) return apiError(`Table "${table}" is not accessible`, 404);

  const url = new URL(request.url);
  const claims = await getAuthContext(request, env);

  if (request.method === "GET") {
    if (table === "audit_logs" || table === "backups") {
      if (!hasAnyRole(claims, ADMIN_ROLES)) return apiError("Unauthorized", 401);
    }
    if (table === "user_roles" && !claims) {
      return apiError("Unauthorized", 401);
    }

    const isHead = url.searchParams.get("head") === "true";
    const wantCount = url.searchParams.get("count") === "exact";
    const rawSelect = url.searchParams.get("select") || "*";
    let selectCols = "*";
    if (rawSelect !== "*") {
      const requested = rawSelect
        .split(",")
        .map((c) => c.trim())
        .filter((c) => def.columns.includes(c));
      if (requested.length > 0) {
        selectCols = requested.map(quoteIdent).join(", ");
      }
    }

    const where = buildWhereClause(def, url.searchParams);
    let extraFilter = "";
    const extraBindings: (string | number)[] = [];
    if (table === "user_roles" && claims && !hasAnyRole(claims, STAFF_ROLES)) {
      extraFilter = where.sql ? " AND (user_id = ? OR LOWER(email) = ?)" : " WHERE (user_id = ? OR LOWER(email) = ?)";
      extraBindings.push(claims.sub, claims.email.toLowerCase());
    }

    let orderSql = "";
    const orderParam = url.searchParams.get("order");
    if (orderParam) {
      const [col, dir] = orderParam.split(".");
      if (col && def.columns.includes(col)) {
        orderSql = ` ORDER BY ${quoteIdent(col)} ${dir === "desc" ? "DESC" : "ASC"}`;
      }
    }

    let limitSql = "";
    const limitParam = parseInt(url.searchParams.get("limit") || "", 10);
    if (Number.isFinite(limitParam) && limitParam > 0 && limitParam <= 1000) {
      limitSql = ` LIMIT ${limitParam}`;
    }

    if (isHead && wantCount) {
      const countRes = await env.DB.prepare(`SELECT COUNT(*) AS count FROM ${quoteIdent(table)}${where.sql}${extraFilter}`)
        .bind(...where.bindings, ...extraBindings)
        .first<{ count: number }>();
      return json({ data: null, count: countRes?.count || 0, error: null });
    }

    const rowsRes = await env.DB.prepare(`SELECT ${selectCols} FROM ${quoteIdent(table)}${where.sql}${extraFilter}${orderSql}${limitSql}`)
      .bind(...where.bindings, ...extraBindings)
      .all<Record<string, unknown>>();

    const isStaff = hasAnyRole(claims, STAFF_ROLES);
    const hydrated = (rowsRes.results || []).map((r) => {
      const item = hydrateRow(r, def);
      if (table === "players" && !isStaff && (!claims || item.user_id !== claims.sub)) {
        delete item.mobile_number;
      }
      return item;
    });

    const single = url.searchParams.get("single") === "true";
    const maybeSingle = url.searchParams.get("maybeSingle") === "true";
    if (single) {
      if (hydrated.length === 0) return apiError("Row not found", 406, "PGRST116");
      return json({ data: hydrated[0], count: wantCount ? hydrated.length : undefined, error: null });
    }
    if (maybeSingle) {
      return json({ data: hydrated[0] || null, count: wantCount ? hydrated.length : undefined, error: null });
    }

    return json({ data: hydrated, count: wantCount ? hydrated.length : undefined, error: null });
  }

  if (!canWriteTable(table, request.method, claims)) {
    return apiError("Authentication required for write operations", claims ? 403 : 401);
  }

  if (request.method === "POST") {
    const rawBody = await request.json<Record<string, unknown> | Array<Record<string, unknown>>>().catch(() => null);
    if (!rawBody) return apiError("Invalid JSON body", 400);
    const rows = Array.isArray(rawBody) ? rawBody : [rawBody];
    if (rows.length === 0) return json({ data: [], error: null });

    const isUpsert =
      url.searchParams.get("upsert") === "true" ||
      (request.headers.get("Prefer") || "").includes("resolution=merge-duplicates");
    const now = new Date().toISOString();
    const insertedOrUpdated: Record<string, unknown>[] = [];
    const realtimeEvents: Array<Record<string, unknown>> = [];

    for (const row of rows) {
      // Non-staff player self-write enforcement
      if (table === "players" && !hasAnyRole(claims, STAFF_ROLES)) {
        row.user_id = claims!.sub;
      }

      const payload: Record<string, unknown> = { ...row };
      if (def.hasId && !payload.id) payload.id = crypto.randomUUID();
      if (def.columns.includes("created_at") && !payload.created_at) payload.created_at = now;
      if (def.hasUpdatedAt && !payload.updated_at) payload.updated_at = now;

      const cols = Object.keys(payload).filter((c) => def.columns.includes(c));
      if (cols.length === 0) continue;

      const values = cols.map((c) => toSqlValue(payload[c], def.jsonColumns.includes(c)));
      const placeholders = cols.map(() => "?").join(", ");
      const colList = cols.map(quoteIdent).join(", ");

      let sql = `INSERT INTO ${quoteIdent(table)} (${colList}) VALUES (${placeholders})`;
      if (isUpsert && cols.includes("id")) {
        const updateCols = cols.filter((c) => c !== "id" && c !== "created_at");
        if (updateCols.length > 0) {
          const assignments = updateCols.map((c) => `${quoteIdent(c)} = excluded.${quoteIdent(c)}`).join(", ");
          sql += ` ON CONFLICT("id") DO UPDATE SET ${assignments}`;
        } else {
          sql += ` ON CONFLICT("id") DO NOTHING`;
        }
      }
      sql += " RETURNING *";

      try {
        const saved = await env.DB.prepare(sql).bind(...values).first<Record<string, unknown>>();
        if (saved) {
          const hydrated = hydrateRow(saved, def);
          insertedOrUpdated.push(hydrated);
          realtimeEvents.push({
            type: "db_change",
            table,
            eventType: isUpsert ? "UPDATE" : "INSERT",
            new: hydrated,
          });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("UNIQUE constraint failed")) {
          return apiError("Duplicate record", 409, "23505");
        }
        return apiError(msg, 400);
      }
    }

    ctx.waitUntil(publishRealtimeEvents(env, realtimeEvents));
    const single = url.searchParams.get("single") === "true" || url.searchParams.get("maybeSingle") === "true";
    return json({ data: single ? (insertedOrUpdated[0] || null) : insertedOrUpdated, error: null }, 201);
  }

  if (request.method === "PATCH") {
    const rawBody = await request.json<Record<string, unknown>>().catch(() => null);
    if (!rawBody) return apiError("Invalid JSON body", 400);

    const payload: Record<string, unknown> = { ...rawBody };
    if (def.hasUpdatedAt && !payload.updated_at) payload.updated_at = new Date().toISOString();

    const cols = Object.keys(payload).filter((c) => def.columns.includes(c) && c !== "id");
    if (cols.length === 0) return apiError("No valid columns to update", 400);

    const where = buildWhereClause(def, url.searchParams);
    if (!where.sql) return apiError("Filter required for update", 400);

    let extraFilter = "";
    const extraBindings: (string | number)[] = [];
    if (table === "players" && !hasAnyRole(claims, STAFF_ROLES)) {
      extraFilter = " AND user_id = ?";
      extraBindings.push(claims!.sub);
    }

    const setClause = cols.map((c) => `${quoteIdent(c)} = ?`).join(", ");
    const setValues = cols.map((c) => toSqlValue(payload[c], def.jsonColumns.includes(c)));

    const res = await env.DB.prepare(
      `UPDATE ${quoteIdent(table)} SET ${setClause}${where.sql}${extraFilter} RETURNING *`
    )
      .bind(...setValues, ...where.bindings, ...extraBindings)
      .all<Record<string, unknown>>();

    const hydrated = (res.results || []).map((r) => hydrateRow(r, def));
    ctx.waitUntil(
      publishRealtimeEvents(
        env,
        hydrated.map((row) => ({ type: "db_change", table, eventType: "UPDATE", new: row }))
      )
    );
    return json({ data: hydrated, error: null });
  }

  if (request.method === "DELETE") {
    const where = buildWhereClause(def, url.searchParams);
    if (!where.sql) return apiError("Filter required for delete", 400);

    const res = await env.DB.prepare(`DELETE FROM ${quoteIdent(table)}${where.sql} RETURNING *`)
      .bind(...where.bindings)
      .all<Record<string, unknown>>();

    const deleted = (res.results || []).map((r) => hydrateRow(r, def));
    ctx.waitUntil(
      publishRealtimeEvents(
        env,
        deleted.map((row) => ({ type: "db_change", table, eventType: "DELETE", old: row }))
      )
    );
    return json({ data: deleted, error: null });
  }

  return apiError("Method not allowed", 405);
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const pathname = url.pathname;

    try {
      if (pathname === "/realtime") {
        if (request.headers.get("Upgrade") !== "websocket") {
          return apiError("WebSocket upgrade required", 426);
        }
        const stub = env.LIVE_HUB.getByName("kapl-global");
        return stub.fetch(request);
      }

      if (pathname === "/realtime/broadcast" && request.method === "POST") {
        const claims = await getAuthContext(request, env);
        if (!claims) return apiError("Unauthorized", 401);
        const body = await request.json<{ channel?: string; event?: string; payload?: unknown }>().catch(() => null);
        if (!body?.event) return apiError("Missing broadcast event", 400);
        ctx.waitUntil(
          publishRealtimeEvents(env, [
            { type: "broadcast", channel: body.channel || "kapl-live-match-sync", event: body.event, payload: body.payload },
          ])
        );
        return json({ success: true });
      }

      if (pathname === "/health" && request.method === "GET") {
        await env.DB.prepare("SELECT 1").first();
        return json({
          status: "ok",
          database: "connected",
          provider: "cloudflare-d1",
          realtimeAvailable: true,
          environment: env.ENVIRONMENT || "production",
          timestamp: new Date().toISOString(),
        });
      }

      if (pathname.startsWith("/auth/")) {
        return await handleAuth(request, env, pathname);
      }

      if (pathname.startsWith("/rpc/")) {
        const rpcName = pathname.slice(5);
        return await handleRpc(request, env, ctx, rpcName);
      }

      if (pathname.startsWith("/db/")) {
        const table = pathname.slice(4);
        return await handleDb(request, env, ctx, table);
      }

      return apiError("Not found", 404);
    } catch (err) {
      console.error(
        JSON.stringify({
          message: "worker unhandled error",
          path: pathname,
          method: request.method,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return apiError(err instanceof Error ? err.message : "Internal server error", 500);
    }
  },
} satisfies ExportedHandler<Env>;
