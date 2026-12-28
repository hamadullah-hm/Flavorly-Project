import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && (env.supabaseServiceRoleKey || env.supabaseAnonKey)
);

export const supabaseAdmin = isSupabaseConfigured
  ? createClient(
      env.supabaseUrl,
      env.supabaseServiceRoleKey || env.supabaseAnonKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    )
  : null;

/**
 * Creates a request-scoped Supabase client using the user's Bearer JWT
 * so Row Level Security (RLS) is enforced automatically by Postgres.
 */
export function createUserSupabaseClient(accessToken) {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    return null;
  }
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
