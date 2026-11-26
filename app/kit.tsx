"use client";

import { useEffect } from "react";

// The taste-skill kit (public/assets) rewrites the page: the console types its lines, the effect paints its
// canvas, the moment wraps words. Run before React has hydrated, those changes made React throw error 418
// and render the page again, wiping them. Loaded here, after hydration, they run on React's finished DOM.
const MODULES = ["/assets/system.js", "/assets/motion/motion.js", "/assets/layout/layout.js"];

export function Kit() {
  useEffect(() => {
    for (const src of MODULES) {
      if (document.querySelector(`script[src="${src}"]`)) continue;
      const s = document.createElement("script");
      s.type = "module";
      s.src = src;
      document.body.appendChild(s);
    }
  }, []);
  return null;
}
