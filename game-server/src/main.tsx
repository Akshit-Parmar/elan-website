import React from "react";
import { createRoot } from "react-dom/client";
import Game from "../app/page";
import "../app/globals.css";
createRoot(document.getElementById("root")!).render(<React.Suspense fallback={<p role="status">Loading Crisis Command…</p>}><Game /></React.Suspense>);
