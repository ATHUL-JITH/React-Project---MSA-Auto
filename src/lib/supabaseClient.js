// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vbukloncrnlvjaznihyk.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZidWtsb25jcm5sdmphem5paHlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkyMzAxNDksImV4cCI6MjA4NDgwNjE0OX0.7G0rEAO6U1p2Sl383XE4iexuSt98j0KDZqsVDzk14l0'

export const supabase = createClient(supabaseUrl, supabaseKey)