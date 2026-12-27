import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
/** सेटिंग नसेल तर null: ॲप नमुना मोडमध्ये चालतं. */
export const supabase = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null;
