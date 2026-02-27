import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://rkoulpjnwrswtlxqxzzu.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJrb3VscGpud3Jzd3RseHF4enp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NjY4NzAsImV4cCI6MjA4NzM0Mjg3MH0.2FcmuJGxqo27ly_QDSTdPrZZUKnI4wxjOEhxGxrRk3c';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
