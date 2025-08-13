import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ulmfncvspnsdmlhcdwim.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVsbWZuY3ZzcG5zZG1saGNkd2ltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2NjM2NjAsImV4cCI6MjA3MDIzOTY2MH0.9AvEpvOZNoCyXjWrfFZSwOzR82uBwz_5BOMehAni3aY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);