// ══════════════════════════════════════════════════
//  SUPABASE CONFIG — fill in YOUR keys below
//  Get them from: Supabase Dashboard → Project Settings → API
// ══════════════════════════════════════════════════

const SUPABASE_URL      = 'https://gfddqhehwjfrtdghdtbd.supabase.co';       // https://xxxx.supabase.co
const SUPABASE_ANON_KEY = 'sb_publishable_U5kT25WFgGsSYCtnfGRWtQ_qoHDuY0v';  // eyJhbGci...

const { createClient } = supabase;
const supabaseClient   = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
