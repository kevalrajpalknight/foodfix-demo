import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConfig {
  url: string;
  key: string;
  isFromEnv: boolean;
}

export function getSavedSupabaseConfig(): SupabaseConfig {
  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

  const localUrl = localStorage.getItem('foodfix_supabase_url');
  const localKey = localStorage.getItem('foodfix_supabase_key');

  return {
    url: (envUrl || localUrl || '').trim(),
    key: (envKey || localKey || '').trim(),
    isFromEnv: !!(envUrl && envKey)
  };
}

export function saveSupabaseConfig(url: string, key: string) {
  if (url) localStorage.setItem('foodfix_supabase_url', url.trim());
  else localStorage.removeItem('foodfix_supabase_url');

  if (key) localStorage.setItem('foodfix_supabase_key', key.trim());
  else localStorage.removeItem('foodfix_supabase_key');
}

export function clearSavedSupabaseConfig() {
  localStorage.removeItem('foodfix_supabase_url');
  localStorage.removeItem('foodfix_supabase_key');
}

let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const { url, key } = getSavedSupabaseConfig();
  if (!url || !key) {
    return null;
  }
  
  try {
    if (supabaseInstance) {
      return supabaseInstance;
    }
    supabaseInstance = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true
      }
    });
    return supabaseInstance;
  } catch (error) {
    console.error('Failed to create Supabase client:', error);
    return null;
  }
}

export function initSupabaseClient() {
  supabaseInstance = null;
  return getSupabaseClient();
}
