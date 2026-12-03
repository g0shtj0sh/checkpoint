"use client";
import { useEffect, useRef } from "react";

// The glow under the pointer, only inside the home hero.
// It trails the pointer a little (eased), lights up when the pointer enters the section and fades out when it leaves.
export function LueurHero() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current, hero = el?.closest("section");
    if (!el || !hero) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    let cx = 0, cy = 0, x = -1, y = -1, frame = 0;
    const boucle = () => {
      const r = hero.getBoundingClientRect(), tx = cx - r.left, ty = cy - r.top;
      if (x < 0) { x = tx; y = ty; }
      x += (tx - x) * 0.16; y += (ty - y) * 0.16;
      el.style.setProperty("--lx", `${x.toFixed(1)}px`);
      el.style.setProperty("--ly", `${y.toFixed(1)}px`);
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(boucle) : 0;
    };
    const bouger = (e: PointerEvent) => {
      cx = e.clientX; cy = e.clientY; el.classList.add("is-on");
      if (!frame) frame = requestAnimationFrame(boucle);
    };
    const sortir = () => el.classList.remove("is-on");
    hero.addEventListener("pointermove", bouger, { passive: true });
    hero.addEventListener("pointerleave", sortir);
    return () => {
      hero.removeEventListener("pointermove", bouger);
      hero.removeEventListener("pointerleave", sortir);
      cancelAnimationFrame(frame);
    };
  }, []);
  return <div ref={ref} className="hn-lueur" aria-hidden="true" />;
}
