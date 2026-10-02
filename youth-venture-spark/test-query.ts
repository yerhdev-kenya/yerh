import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://bxkeegvzuzbkykluaxzp.supabase.co',
  'sb_publishable_uJKFw_pHailM3cSYpdvWuw_Le_gixt0'
)

async function run() {
  const { data, error } = await supabase.from('opportunities').select('slug').limit(1);
  console.log("Check slug error:", error);
}

run();
