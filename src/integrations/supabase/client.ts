/**
 * Supabase client configuration.
 *
 * The SUPABASE_URL and anon key are safe to expose in the frontend bundle —
 * they are "publishable" keys. All data security is enforced by Row Level
 * Security (RLS) policies on the database, not by hiding these keys.
 *
 * NEVER put the SUPABASE_SERVICE_ROLE_KEY in frontend code.
 *
 * Session persistence:
 *   - Default: sessionStorage (clears when tab/browser closes)
 *   - "Remember me" checked: localStorage (persists across sessions)
 *   The remember preference is stored in localStorage under 'se-remember-me'.
 */
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('Missing Supabase environment variables. Check your .env file.');
}

/** Check if user opted in to "Remember me" */
function getRememberMe(): boolean {
  try {
    return localStorage.getItem('se-remember-me') === 'true';
  } catch {
    return false;
  }
}

export function setRememberMe(value: boolean) {
  try {
    if (value) {
      localStorage.setItem('se-remember-me', 'true');
    } else {
      localStorage.removeItem('se-remember-me');
    }
  } catch { /* private browsing */ }
}

/**
 * Pick storage backend based on "Remember me" preference.
 * - Remember me ON  → localStorage  (survives tab/browser close)
 * - Remember me OFF → sessionStorage (clears on tab/browser close)
 */
const authStorage = typeof window !== 'undefined'
  ? (getRememberMe() ? window.localStorage : window.sessionStorage)
  : undefined;

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: authStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
