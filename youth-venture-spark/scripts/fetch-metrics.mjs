import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function getMetrics() {
  console.log("Fetching metrics from YERH database...");

  // 1. Total Profiles (Registered Users)
  const { count: totalUsers, error: err1 } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  // 2. Entrepreneurs / Startups (Ventures)
  const { count: totalVentures, error: err2 } = await supabase
    .from("ventures")
    .select("*", { count: "exact", head: true });

  // 3. Mentorship Pairings
  const { count: totalMatches, error: err3 } = await supabase
    .from("mentorship_matches")
    .select("*", { count: "exact", head: true });

  // 4. Products in Marketplace
  const { count: totalProducts, error: err4 } = await supabase
    .from("marketplace_products")
    .select("*", { count: "exact", head: true });

  // 5. Total Events / Workshops
  const { count: totalEvents, error: err5 } = await supabase
    .from("events")
    .select("*", { count: "exact", head: true });

  // 6. Total Courses
  const { count: totalCourses, error: err6 } = await supabase
    .from("courses")
    .select("*", { count: "exact", head: true });

  console.log("-----------------------------------------");
  console.log(`Total Registered Users (Students/Entrepreneurs/Mentors): ${totalUsers}`);
  console.log(`Total Ventures/Startups Registered: ${totalVentures}`);
  console.log(`Total Mentor-Mentee Pairings (YEM): ${totalMatches}`);
  console.log(`Total Products on Marketplace: ${totalProducts}`);
  console.log(`Total Events/Workshops: ${totalEvents}`);
  console.log(`Total Courses/Bootcamps: ${totalCourses}`);
  console.log("-----------------------------------------");
}

getMetrics();
