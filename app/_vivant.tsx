"use client";
import { useEffect } from "react";

// The living ground: the pointer's position as CSS variables on <html>.
// --mx/--my run from -1 to 1 (the hero collage leans on them), --cx/--cy are pixels (the glow follows them).
export function FondVivant() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    const root = document.documentElement;
    let frame = 0, x = innerWidth / 2, y = innerHeight / 3;
    const poser = () => {
      frame = 0;
      root.style.setProperty("--mx", ((x / innerWidth) * 2 - 1).toFixed(3));
      root.style.setProperty("--my", ((y / innerHeight) * 2 - 1).toFixed(3));
      root.style.setProperty("--cx", `${x}px`);
      root.style.setProperty("--cy", `${y}px`);
    };
    const bouger = (e: PointerEvent) => { x = e.clientX; y = e.clientY; if (!frame) frame = requestAnimationFrame(poser); };
    addEventListener("pointermove", bouger, { passive: true });
    root.classList.add("fond-vivant");
    poser();
    return () => { removeEventListener("pointermove", bouger); cancelAnimationFrame(frame); };
  }, []);
  return <div className="lueur" aria-hidden="true" />;
}
