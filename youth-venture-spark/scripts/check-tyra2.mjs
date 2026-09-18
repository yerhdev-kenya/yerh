import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function checkTyra() {
  const ownerId = '0e69b3a5-bbb5-4471-932a-060c00d9f0e9'; // Tyra
  
  // 3. Check mentorship_matches goals by mentee_id
  const { data: matches } = await supabase
    .from('mentorship_matches')
    .select('id, goals, status, venture_id')
    .eq('mentee_id', ownerId);
    
  console.log(`mentorship_matches by mentee ${ownerId}:`, matches?.length);
  if (matches && matches.length > 0) {
    console.log("Match:", matches[0]);
  }
}

checkTyra();
