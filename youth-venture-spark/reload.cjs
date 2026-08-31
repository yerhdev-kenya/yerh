const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('', '');
async function test() {
  await supabase.rpc('reload_schema'); // Not standard but let's try
}
test();
