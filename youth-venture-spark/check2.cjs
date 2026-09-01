
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://bxkeegvzuzbkykluaxzp.supabase.co', 'sb_publishable_uJKFw_pHailM3cSYpdvWuw_Le_gixt0');
async function check() {
  const { data, error } = await supabase.from('course_payments').select('payer_id').limit(1);
  console.log(error || data);
}
check();
