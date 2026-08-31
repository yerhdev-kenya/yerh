import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { YerhApp } from "@/app/YerhApp";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <YerhApp />
  </StrictMode>,
);

// Test Commit
