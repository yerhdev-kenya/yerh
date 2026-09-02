import { supabase } from "./src/lib/client";
async function test() {
  const { data } = await supabase.rpc("issue_event_certificate", { p_event_id: "test" });
  console.log(data);
}
