import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://chltyyagyhebmnnjvgwl.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNobHR5eWFneWhlYm1ubmp2Z3dsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMjk5MTMsImV4cCI6MjA3MzYwNTkxM30.H52gFQlWyfLio8Iv8xQ5JkJorrZHarCVPgd2v5315u8';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNobHR5eWFneWhlYm1ubmp2Z3dsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAyOTkxMywiZXhwIjoyMDczNjA1OTEzfQ.XPdvOYl8zTz482ngPyZwFDMPic9GXvwONJWaGtlG3gY';

// Cliente público (para uso no frontend)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Cliente com privilégios administrativos (para uso no backend/análise)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export default supabase;