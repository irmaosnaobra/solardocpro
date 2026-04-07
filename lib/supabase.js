import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://lnmcntclryceceplidvs.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxubWNudGNscnljZWNlcGxpZHZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1Mjk2MjAsImV4cCI6MjA5MTEwNTYyMH0.TIFKinqap0NaYZb79aw3Ts-qyuxVzDwa_wejgrgW4Oc";
export const supabase = createClient(url, key);
