export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppRole =
  | 'admin'
  | 'co_admin'
  | 'user'
  | 'primary_scorer'
  | 'secondary_scorer'
  | 'captain'
  | 'owner'
  | 'player';

export interface CloudflareUser {
  id: string;
  email?: string;
  email_confirmed_at?: string;
  confirmed_at?: string;
  phone?: string;
  aud: string;
  role: string;
  app_metadata: Record<string, unknown>;
  user_metadata: Record<string, any>;
  created_at: string;
  updated_at?: string;
}

export interface CloudflareSession {
  provider?: 'cloudflare';
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at: number;
  token_type: string;
  user: CloudflareUser;
}

export type User = CloudflareUser;
export type Session = CloudflareSession;

export interface DbError {
  message: string;
  code?: string;
  status?: number;
}

export interface DbResult<T = any> {
  data: T | null;
  error: DbError | null;
  count?: number;
}
