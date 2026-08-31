const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://bxkeegvzuzbkykluaxzp.supabase.co', 'sb_publishable_uJKFw_pHailM3cSYpdvWuw_Le_gixt0');
async function test() {
  const { error } = await supabase.from('courses').insert({
    title: 'Test Course',
    description: 'Test',
    pass_mark_percentage: 70,
    approval_status: 'pending'
  });
  console.log('Result:', error ? error : 'Success');
}
test();
