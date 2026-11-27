import type { Metadata, Viewport } from "next";
import pkg from "../package.json";
import { JEUX, VPS, prixAppel, prixEuros } from "@/lib/catalogue";
import "./globals.css";
import { Kit } from "./kit";
import { FondVivant } from "./_vivant";

export const metadata: Metadata = {
  title: { default: "Checkpoint : hébergeur de serveurs de jeux et de VPS", template: "%s · Checkpoint" },
  description:
    "Serveurs Minecraft, FiveM, Rust, Palworld, ARK et 12 autres jeux, VPS Linux, Windows et Pterodactyl, bots Discord et noms de domaine, à partir de 2,99 € par mois.",
  openGraph: {
    type: "website",
    title: "Checkpoint : serveurs de jeux et VPS",
    description: "17 jeux, 3 VPS, livraison en 60 secondes, à partir de 2,99 € par mois.",
  },
  icons: { icon: "/favicon.svg" },
  other: { "site-kind": "software", "page-type": "software" },
};

export const viewport: Viewport = { themeColor: "#0d0a07" };

const PALETTE = `:root {
  --p-bg: #0d0a07; --p-surface: #1a140e; --p-ink: #f5eee4; --p-muted: #ab9c8b;
  --p-accent: #ff9a3c; --p-accent-ink: #170d04; --p-action: #ff8a24; --p-action-ink: #170d04;
  --p-inv-bg: #ff8a24; --p-inv-surface: #f07c18; --p-inv-ink: #140b03; --p-inv-muted: #4a2a10;
  --p-inv-accent: #140b03; --p-inv-accent-ink: #ff8a24; --p-inv-action: #140b03; --p-inv-action-ink: #ff9a3c;
  --font-display: "Chakra Petch", "Geist", system-ui, sans-serif;
  --font-text: "Geist", system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 700;
  --display-tracking: -0.01em;
  --display-tracking-xl: -0.015em;
}`;

const ARROW = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

const CHEV = (
  <svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const DISPO = JEUX.filter((j) => !j.bientot);

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" data-type="software" data-ground="sand" data-radius="soft" data-buttons="solid" data-motion suppressHydrationWarning>
      <head>
        {/* deal (taste-skill): kind software · palette walnut-tan · type geist · hero split · nav-cards ·
            footer-dark · close-word · rhythm surface-pairs · buttons solid · mark arc · moment word-highlight */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=Geist:wght@400..700&family=Geist+Mono:wght@400..500&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/assets/system.css" />
        <link rel="stylesheet" href="/assets/ui/cards.css" />
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <link rel="stylesheet" href="/assets/backgrounds/backgrounds.css" />
        <link rel="stylesheet" href="/assets/layout/layout.css" />
        <link rel="stylesheet" href="/assets/icons/icon.css" />
        <link rel="stylesheet" href="/assets/ui/base.css" />
        <link rel="stylesheet" href="/assets/ui/terminal-run/fragment.css" />
        <style dangerouslySetInnerHTML={{ __html: PALETTE }} />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700);" +
              "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)",
          }}
        />
        <link rel="modulepreload" href="/assets/moments/moments.js" />
        <link rel="modulepreload" href="/assets/moments/lib.js" />
        <link rel="modulepreload" href="/assets/moments/word-highlight/moment.js" />
      </head>
      <body suppressHydrationWarning>
        <header className="nav">
          <div className="wrap nav__bar">
            <a className="skip-link" href="#top">Aller au contenu</a>
            <a className="nav__logo" href="/"><span className="mark" data-mark="arc" aria-hidden="true"></span>Checkpoint</a>
            <nav className="nav__links" aria-label="Principal">
              <div className="nav__item">
                <a className="nav__link" href="/serveur-de-jeux">Serveurs de jeux {CHEV}</a>
                <div className="nav__menu">
                  <div className="wrap grid">
                    {[0, 1, 2, 3].map((c) => (
                      <div key={c} className="menu-col span-3">
                        <p className="t-label">{c === 0 ? "17 jeux" : "\u00a0"}</p>
                        {DISPO.slice(c * 5, c * 5 + 5).map((j) => (
                          <a key={j.slug} href={"/jeux/" + j.slug}>{j.nom}<span>à partir de {prixEuros(prixAppel(j)!)}</span></a>
                        ))}
                        {c === 3 && <a href="/serveur-de-jeux">Tous les jeux<span>et les 2 jeux à venir</span></a>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="nav__item">
                <a className="nav__link" href="/vps">VPS {CHEV}</a>
                <div className="nav__menu"><div className="wrap grid">
                  <div className="menu-col span-4">
                    <p className="t-label">Serveurs virtuels</p>
                    {VPS.map((v) => <a key={v.slug} href={"/vps/" + v.slug}>{v.nom}<span>à partir de {prixEuros(v.intel[0].prix)}, {v.acces}</span></a>)}
                    <a href="/vps">Comparer les 3 VPS<span>accès, usages et prix côte à côte</span></a>
                  </div>
                </div></div>
              </div>
              <div className="nav__item">
                <a className="nav__link" href="/bot-discord">Cloud {CHEV}</a>
                <div className="nav__menu"><div className="wrap grid">
                  <div className="menu-col span-4">
                    <p className="t-label">Services</p>
                    <a href="/bot-discord">Bot Discord<span>à partir de 1,99 € par mois</span></a>
                    <a href="/nom-de-domaine">Nom de domaine<span>à partir de 14,99 € par an</span></a>
                  </div>
                </div></div>
              </div>
              <div className="nav__item">
                <a className="nav__link" href="/a-propos">Entreprise {CHEV}</a>
                <div className="nav__menu"><div className="wrap grid">
                  <div className="menu-col span-4">
                    <p className="t-label">Checkpoint</p>
                    <a href="/a-propos">À propos<span>JCorp et son infrastructure</span></a>
                    <a href="/statut">Statut des services<span>l&apos;état réel, en direct</span></a>
                    <a href="/blog">Blog<span>guides d&apos;hébergement</span></a>
                    <a href="/lexique">Lexique<span>les mots des serveurs</span></a>
                    <a href="/partenaires">Nos outils<span>les logiciels derrière le site</span></a>
                  </div>
                </div></div>
              </div>
            </nav>
            <div className="nav__actions">
              <a className="btn btn--primary" href="/serveur-de-jeux">Choisir un serveur</a>
            </div>
            <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          </div>
        </header>

        {children}

        <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
          <div className="wrap">
            <div className="closing__cta close--word">
              <div className="section-head--split">
                <div>
                  <h2 id="close-h">Prêt à lancer votre serveur</h2>
                  <p className="t-lead">Livré en 60 secondes, sans engagement, à partir de 2,99 € par mois.</p>
                </div>
                <a className="btn btn--primary" href="/serveur-de-jeux">Choisir un serveur{ARROW}</a>
              </div>
              <p className="close__word" aria-hidden="true">Checkpoint</p>
            </div>
            <div className="closing__links">
              <div className="grid">
                <div className="span-4 stack-4">
                  <a className="nav__logo" href="/"><span className="mark" data-mark="arc" aria-hidden="true"></span>Checkpoint</a>
                  <p className="footer__lede">Serveurs de jeux et VPS sur Ryzen 9, anti-DDoS inclus et support 7 jours sur 7. Une marque de JCorp.</p>
                </div>
                <div className="span-2 footer__col"><h3>Jeux</h3><ul>{DISPO.slice(0, 6).map((j) => <li key={j.slug}><a href={"/jeux/" + j.slug}>{j.nom}</a></li>)}<li><a href="/serveur-de-jeux">Tous les jeux</a></li></ul></div>
                <div className="span-2 footer__col"><h3>VPS et cloud</h3><ul>{VPS.map((v) => <li key={v.slug}><a href={"/vps/" + v.slug}>{v.nom}</a></li>)}<li><a href="/bot-discord">Bot Discord</a></li><li><a href="/nom-de-domaine">Nom de domaine</a></li></ul></div>
                <div className="span-2 footer__col"><h3>Entreprise</h3><ul><li><a href="/a-propos">À propos</a></li><li><a href="/statut">Statut</a></li><li><a href="/blog">Blog</a></li><li><a href="/lexique">Lexique</a></li><li><a href="/partenaires">Nos outils</a></li></ul></div>
                <div className="span-2 footer__col"><h3>Légal</h3><ul><li><a href="/mentions-legales">Mentions légales</a></li><li><a href="/cgv">CGV</a></li><li><a href="/confidentialite">Confidentialité</a></li><li><a href="/credits">Crédits</a></li></ul></div>
              </div>
              <div className="footer__legal">
                <span>&copy; 2026 JCorp · version {pkg.version} · projet de démonstration, aucun paiement</span>
                <span>Carte bancaire, Apple Pay et Google Pay (démonstration)</span>
              </div>
            </div>
          </div>
        </footer>

        <Kit />
        <FondVivant />
      </body>
    </html>
  );
}
