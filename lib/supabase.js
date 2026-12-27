const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
/** सेटिंग नसेल तर false: ॲप नमुना मोडमध्ये चालतं. */
export const hasDb = !!(url && key);
let client;
/** लायब्ररी मोठी आहे, म्हणून लॉगिन असेल किंवा करायचं असेल तेव्हाच उतरते. */
export const db = () => (client ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url, key, { auth: { flowType: 'pkce' } })).catch((e) => { client = undefined; throw e; }));
/** आधीचं लॉगिन आहे किंवा Google कडून परत आलो आहोत का */
export function mayBeSignedIn() {
  try { return /[?&](code|error)=/.test(location.search) || Object.keys(localStorage).some((k) => /^sb-.+-auth-token/.test(k) && !k.endsWith('-code-verifier')); } catch { return true; }
}
