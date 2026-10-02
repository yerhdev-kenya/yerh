import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.VITE_SUPABASE_URL || 'http://localhost:54321', // Note: usually Supabase local has a REST endpoint
  process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'dummy'
)

async function testInsert() {
  const payload = {
    title: "Test Opp",
    slug: "test-opp-" + Date.now(),
    summary: "Test summary",
    description_md: "Test desc",
    description: "Test desc",
    category: "Funding",
    organizer_name: "YERH",
    opportunity_type: "external",
    capture_mode: "gate_details",
    status: "draft",
    is_featured: false,
    external_url: "",
    is_rolling: false
  }

  // Need auth token if RLS is on, but service key bypasses RLS if available.
  // We can just hit the actual endpoint using the anon key with a JWT, or we can just fetch from the dev server config
}
testInsert();
