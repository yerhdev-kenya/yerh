import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { YerhApp } from "@/app/YerhApp";
import "./styles.css";

console.log("USING SUPABASE URL:", import.meta.env.VITE_SUPABASE_URL);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <YerhApp />
  </StrictMode>,
);

// Test Commit
