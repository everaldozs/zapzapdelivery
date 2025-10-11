import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

// Safe no-op Supabase client to avoid crashes when env vars are missing
function createSupabaseNoop(): any {
  const noopPromise = async () => ({ data: null, error: { message: 'Supabase não configurado' } });

  const noopChannel = {
    on: () => noopChannel,
    subscribe: () => ({ status: 'not_configured' }),
    unsubscribe: () => {}
  };

  return {
    // Realtime
    channel: () => noopChannel,
    removeChannel: () => {},

    // Query builder methods (minimal no-ops to be safe if called accidentally)
    from: () => ({
      select: noopPromise,
      insert: noopPromise,
      update: noopPromise,
      delete: noopPromise,
      eq: () => ({ select: noopPromise, insert: noopPromise, update: noopPromise, delete: noopPromise })
    }),

    // Auth/admin placeholders (not used on client)
    auth: { admin: {} },

    // Storage/functions placeholders
    storage: {},
    functions: {}
  };
}

export const supabase: any = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : createSupabaseNoop();

if (!isSupabaseConfigured) {
  console.error('Supabase client not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
}

export const isSupabaseAdminConfigured = isSupabaseConfigured && !!supabaseServiceKey;

if (!supabaseServiceKey) {
  console.warn('SUPABASE_SERVICE_ROLE_KEY is not set. Admin operations will be disabled.');
}

export const supabaseAdmin: any = isSupabaseAdminConfigured
  ? createClient(supabaseUrl as string, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : createSupabaseNoop();

export default supabase;