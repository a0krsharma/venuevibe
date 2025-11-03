import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Supabase credentials
const supabaseUrl = 'https://lxmmbhluigdkxwzwcjpc.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx4bW1iaGx1aWdka3h3endjanBjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEzNjg2NDIsImV4cCI6MjA3Njk0NDY0Mn0.B6DP95sf2jI6Y-ubkd1j6Uk8VCPCooPfcdkiBHIyI7s'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
