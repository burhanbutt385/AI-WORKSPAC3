import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from './env.js';
import { AppError } from '../utils/AppError.js';

let adminClient = null;
let authClient = null;

/**
 * Returns the backend-only Supabase client authenticated with the service-role key.
 * Never expose this client or key to frontend code.
 */
export function getSupabaseAdmin() {
  if (adminClient) return adminClient;

  if (!isSupabaseConfigured()) {
    throw new AppError(
      'Supabase is not configured. Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in backend/.env.',
      503,
      'SUPABASE_NOT_CONFIGURED'
    );
  }

  adminClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return adminClient;
}

/**
 * Returns a Supabase client using the anon key for user-facing auth operations (sign-in / token check).
 */
export function getSupabaseAuthClient() {
  if (authClient) return authClient;

  if (!env.supabaseUrl || !env.supabaseAnonKey || env.supabaseUrl.includes('your-project-ref')) {
    throw new AppError(
      'Supabase Auth is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in backend/.env.',
      503,
      'SUPABASE_NOT_CONFIGURED'
    );
  }

  authClient = createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return authClient;
}

/**
 * Allows automated tests to inject mock Supabase clients cleanly.
 */
export function setSupabaseClientsForTesting({ admin = null, auth = null } = {}) {
  adminClient = admin;
  authClient = auth;
}
