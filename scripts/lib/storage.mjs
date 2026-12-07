// Helpers for the household scripts: folders, .env names and the Supabase sign-in.

import os from 'node:os'
import path from 'node:path'
import { createClient } from '@supabase/supabase-js'

export const BUCKET = 'household-docs'

export const DEFAULT_LOG_DIR = path.join(os.homedir(), 'OneDrive', 'Sync', 'Programs', 'Logs', 'Household-App')
export const logDir = () => process.env.HOUSE_LOG_DIR || DEFAULT_LOG_DIR

// Signs in as a household member (HOUSE_EMAIL / HOUSE_PASSWORD in .env) so RLS applies as normal.
export async function signIn() {
  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: anonKey, HOUSE_EMAIL: email, HOUSE_PASSWORD: password } = process.env
  const missing = Object.entries({ VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: anonKey, HOUSE_EMAIL: email, HOUSE_PASSWORD: password })
    .filter(([, v]) => !v)
    .map(([k]) => k)
  if (missing.length) throw new Error(`Missing in .env: ${missing.join(', ')}`)
  const supabase = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(`Sign-in failed: ${error.message}`)
  return supabase
}
