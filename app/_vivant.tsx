"use client";
import { useEffect } from "react";

// The living ground: the pointer's position as CSS variables on <html>.
// --mx/--my run from -1 to 1 (the hero collage leans on them), --cx/--cy are pixels (the glow follows them).
// What appears as you scroll: headings, cards, pictures, rows, each after the one before it in the same group
const APPARAIT = [
  "main > section:not(.hero) .section-head", "main > section:not(.hero) .section-head--row", "main .card", "main .carte-jeu", "main .illu",
  "main .zones > li", "main .rows > li", "main .chiffres > div", "main .tableau-defile", "main .avis figure", "main .faq details",
  "main .pastilles > li", "main .puces > li", "main .frame", "main .statement .mo-wh__text", "footer .closing__cta", "footer .footer__col",
].join(",");

function animations() {
  const vus = new IntersectionObserver((entrees) => {
    for (const en of entrees) if (en.isIntersecting) { en.target.classList.add("vu"); vus.unobserve(en.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  const comptes = new IntersectionObserver((entrees) => {
    for (const en of entrees) if (en.isIntersecting) { comptes.unobserve(en.target); compter(en.target as HTMLElement); }
  }, { threshold: 0.6 });

  // tag what is new in the page (sections stream in after the database read), then watch it
  const scanner = () => {
    const rang = new Map<Element, number>();
    for (const e of document.querySelectorAll<HTMLElement>(APPARAIT)) {
      if (e.dataset.rv !== undefined || e.closest(".hero, .nav")) continue;
      const parent = e.parentElement!, n = rang.get(parent) ?? 0;
      rang.set(parent, n + 1);
      // already on screen: never hide it (hiding then showing what is visible is what made pages blink)
      if (e.getBoundingClientRect().top < innerHeight) { e.dataset.rv = "fixe"; continue; }
      e.dataset.rv = "";
      e.style.setProperty("--rv-d", `${Math.min(n, 8) * 70}ms`);
      vus.observe(e);
    }
    for (const b of document.querySelectorAll<HTMLElement>(".chiffres b:not([data-compte])")) { b.dataset.compte = ""; comptes.observe(b); }
  };
  let attente = 0;
  const mo = new MutationObserver(() => { if (!attente) attente = requestAnimationFrame(() => { attente = 0; scanner(); }); });
  mo.observe(document.body, { childList: true, subtree: true });
  scanner();
  return () => { mo.disconnect(); vus.disconnect(); comptes.disconnect(); };
}

// A figure counts up from zero the first time it comes into view ("5,7 GHz", "60 s", "17", "7 j/7")
function compter(el: HTMLElement) {
  const texte = el.textContent ?? "", m = texte.match(/^(\d+)(?:,(\d+))?(.*)$/);
  if (!m) return;
  const fin = parseFloat(`${m[1]}.${m[2] ?? 0}`), dec = m[2]?.length ?? 0, reste = m[3], t0 = performance.now();
  const pas = (t: number) => {
    const k = Math.min(1, (t - t0) / 1400), v = fin * (1 - Math.pow(1 - k, 3));
    el.textContent = v.toFixed(dec).replace(".", ",") + reste;
    if (k < 1) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}

export function FondVivant() {
  // the bar thickens once the page has scrolled
  useEffect(() => {
    const nav = document.querySelector(".nav");
    const maj = () => nav?.classList.toggle("is-scrolled", scrollY > 12);
    addEventListener("scroll", maj, { passive: true });
    maj();
    return () => removeEventListener("scroll", maj);
  }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("rv-on");
    return animations();
  }, []);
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
