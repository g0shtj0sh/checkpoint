import type { Metadata, Viewport } from "next";
import pkg from "../package.json";
import { JEUX, VPS, prixAppel, prixEuros } from "@/lib/catalogue";
import "./globals.css";
import { Kit } from "./kit";
import { FondVivant } from "./_vivant";
import { EntreeMenu } from "./_ui";

export const metadata: Metadata = {
  title: { default: "Checkpoint : hébergeur de serveurs de jeux et de VPS", template: "%s · Checkpoint" },
  description:
    "Serveurs Minecraft, FiveM, Rust, Palworld, ARK et 12 autres jeux, VPS Linux, Windows et Pterodactyl, bots Discord et noms de domaine, à partir de 2,99 € par mois.",
  openGraph: {
    type: "website",
    title: "Checkpoint : serveurs de jeux et VPS",
    description: "17 jeux, 3 VPS, livraison en 60 secondes, à partir de 2,99 € par mois.",
  },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "48x48" }], apple: "/apple-touch-icon.png" },
  manifest: "/site.webmanifest",
  other: { "site-kind": "software", "page-type": "software" },
};

export const viewport: Viewport = { themeColor: "#17120c" };

const PALETTE = `:root {
  --p-bg: #17120c; --p-surface: #221a12; --p-ink: #ece6dc; --p-muted: #a69a8a;
  --p-accent: #c9a582; --p-accent-ink: #17120c; --p-action: #c9a582; --p-action-ink: #17120c;
  --p-inv-bg: #c9a582; --p-inv-surface: #bb9874; --p-inv-ink: #111111; --p-inv-muted: #3a3129;
  --p-inv-accent: #111111; --p-inv-accent-ink: #c9a582; --p-inv-action: #111111; --p-inv-action-ink: #c9a582;
  --font-display: "Geist", system-ui, sans-serif;
  --font-text: "Geist", system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 500;
  --display-tracking: -0.035em;
  --display-tracking-xl: -0.045em;
}`;

// The Checkpoint flag (brand/logo, built by brand/source/build.py): a cream pole, two beige squares on a diagonal
const LOGO = (
  <svg className="logo-drapeau" viewBox="52 36 152 176" aria-hidden="true">
    <path fill="var(--ink)" d="M52 48a12 12 0 0 1 24 0v152a12 12 0 0 1-24 0z" />
    <path fill="var(--accent)" d="M84 40h60v44H84zM144 84h60v44h-60z" />
  </svg>
);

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
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&family=Geist+Mono:wght@400..500&display=swap" rel="stylesheet" />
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
            <a className="nav__logo" href="/" aria-label="Checkpoint, accueil">{LOGO}<span>Checkpoint</span></a>
            <nav className="nav__links" aria-label="Principal">
              <div className="nav__item">
                <a className="nav__link" href="/serveur-de-jeux">Serveurs de jeux {CHEV}</a>
                <div className="nav__menu">
                  <div className="wrap grid">
                    {[0, 1, 2, 3].map((c) => (
                      <div key={c} className="menu-col span-3">
                        <p className="t-label">{c === 0 ? "17 jeux" : "\u00a0"}</p>
                        {DISPO.slice(c * 5, c * 5 + 5).map((j) => (
                          <EntreeMenu key={j.slug} href={"/jeux/" + j.slug} nom={j.nom} detail={`à partir de ${prixEuros(prixAppel(j)!)}`} image={`/images/jeux/${j.slug}-480.jpg`} />
                        ))}
                        {c === 3 && <EntreeMenu href="/serveur-de-jeux" nom="Tous les jeux" detail="et les 2 jeux à venir" icone="grille" />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="nav__item nav__item--carte">
                <a className="nav__link" href="/vps">VPS {CHEV}</a>
                <div className="nav__menu"><div className="wrap grid">
                  <div className="menu-col">
                    <p className="t-label">Serveurs virtuels</p>
                    {VPS.map((v) => <EntreeMenu key={v.slug} href={"/vps/" + v.slug} nom={v.nom} detail={`à partir de ${prixEuros(v.intel[0].prix)}, ${v.acces}`} logo={({ linux: "linux-tux", windows: "windows", pterodactyl: "pterodactyl" } as Record<string, string>)[v.slug]} />)}
                    <EntreeMenu href="/vps" nom="Comparer les 3 VPS" detail="accès, usages et prix côte à côte" icone="grille" />
                  </div>
                </div></div>
              </div>
              <div className="nav__item nav__item--carte">
                <a className="nav__link" href="/bot-discord">Cloud {CHEV}</a>
                <div className="nav__menu"><div className="wrap grid">
                  <div className="menu-col">
                    <p className="t-label">Services</p>
                    <EntreeMenu href="/bot-discord" nom="Bot Discord" detail="à partir de 1,99 € par mois" logo="discord-icon" />
                    <EntreeMenu href="/nom-de-domaine" nom="Nom de domaine" detail="à partir de 14,99 € par an" icone="globe" />
                  </div>
                </div></div>
              </div>
              <div className="nav__item nav__item--carte">
                <a className="nav__link" href="/a-propos">Entreprise {CHEV}</a>
                <div className="nav__menu"><div className="wrap grid">
                  <div className="menu-col">
                    <p className="t-label">Checkpoint</p>
                    <EntreeMenu href="/a-propos" nom="À propos" detail="JCorp et son infrastructure" icone="info" />
                    <EntreeMenu href="/statut" nom="Statut des services" detail="l'état réel, en direct" icone="activite" />
                    <EntreeMenu href="/blog" nom="Blog" detail="guides d'hébergement" icone="article" />
                    <EntreeMenu href="/lexique" nom="Lexique" detail="les mots des serveurs" icone="livre" />
                    <EntreeMenu href="/partenaires" nom="Nos outils" detail="les logiciels derrière le site" icone="outil" />
                  </div>
                </div></div>
              </div>
            </nav>
            <div className="nav__actions">
              <a className="nav__statut" href="/statut"><span className="nav__point" aria-hidden="true" />Statut</a>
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
                  <a className="nav__logo" href="/" aria-label="Checkpoint, accueil">{LOGO}<span>Checkpoint</span></a>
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
