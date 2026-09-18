import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function checkTyra() {
  // 1. Find Tyra's venture
  const { data: ventures } = await supabase
    .from('ventures')
    .select('id, business_name, owner_id')
    .ilike('business_name', '%Mama Fua%');
    
  console.log("Ventures found:", ventures);
  if (!ventures || ventures.length === 0) return;
  
  const ventureId = ventures[0].id;
  const ownerId = ventures[0].owner_id;
  
  // 2. Check incubation_submissions
  const { data: subs } = await supabase
    .from('incubation_submissions')
    .select('*')
    .eq('venture_id', ventureId);
    
  console.log(`incubation_submissions for venture ${ventureId}:`, subs?.length);
  if (subs && subs.length > 0) {
    console.log(subs.map(s => ({ id: s.id, status: s.status })));
  }
  
  // 3. Check mentorship_matches goals
  const { data: matches } = await supabase
    .from('mentorship_matches')
    .select('id, goals, status')
    .eq('venture_id', ventureId);
    
  console.log(`mentorship_matches for venture ${ventureId}:`, matches?.length);
  if (matches && matches.length > 0) {
    console.log("Goals:", matches[0].goals);
  }
}

checkTyra();
