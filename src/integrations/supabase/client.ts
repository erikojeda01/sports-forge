/**
 * Supabase client configuration.
 *
 * The SUPABASE_URL and anon key are safe to expose in the frontend bundle —
 * they are "publishable" keys. All data security is enforced by Row Level
 * Security (RLS) policies on the database, not by hiding these keys.
 *
 * NEVER put the SUPABASE_SERVICE_ROLE_KEY in frontend code.
 */
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
  || "https://jgbinlqstvlzjcdqkmvm.supabase.co";

const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
  || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpnYmlubHFzdHZsempjZHFrbXZtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQxOTA1NTIsImV4cCI6MjA4OTc2NjU1Mn0.rdnTBBYMr78Zk0pRh8nI-MrBGSzny758DPxRV3j4pyU";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,   // Handles OAuth and magic link redirects
  },
});
