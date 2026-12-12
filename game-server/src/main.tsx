import React from "react";
import { createRoot } from "react-dom/client";
const Game=React.lazy(()=>import("../app/page"));
const PublicTutorial=React.lazy(()=>import("../app/PublicTutorial"));
const publicPractice=/\/crisis-command\/tutorial\/?$/.test(location.pathname);
import "../app/globals.css";
createRoot(document.getElementById("root")!).render(<React.Suspense fallback={<p role="status">Loading Crisis Command…</p>}>{publicPractice?<PublicTutorial/>:<Game />}</React.Suspense>);
