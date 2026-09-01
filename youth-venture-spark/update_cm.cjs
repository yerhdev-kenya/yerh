const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('http://127.0.0.1:54321', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRlZmF1bHQiLCJyb2xlIjoic2VydmljZV9yb2xlIiwiaWF0IjoxNzEzODcwMDAwLCJleHAiOjE4MDQyMDUwMDB9.s1eG-Pq8V7hO8h62L0yq7s6wH4-rYw2U0wHq2z1w');

async function run() {
  // get a user
  const { data: users } = await supabase.from('profiles').select('*').limit(1);
  const u = users[0];
  await supabase.from('profiles').update({ role: 'content_manager' }).eq('id', u.id);
  console.log('Set user to content_manager:', u.id, u.full_name);
}
run();
