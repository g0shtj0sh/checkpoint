import type { Metadata, Viewport } from "next";
import pkg from "../package.json";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Checkpoint : serveurs de jeux et VPS à partir de 4,99 € par mois", template: "%s · Checkpoint" },
  description:
    "Hébergement de serveurs Minecraft, Rust, Valheim, Palworld et ARK, et de VPS Linux. Huit offres de 2 à 6 vCPU, supervisées par Prometheus et Grafana.",
  openGraph: {
    type: "website",
    title: "Checkpoint : serveurs de jeux et VPS",
    description: "Huit offres de 2 à 6 vCPU, à partir de 4,99 € par mois.",
  },
  icons: { icon: "/favicon.svg" },
  other: { "site-kind": "software", "page-type": "software" },
};

export const viewport: Viewport = { themeColor: "#2b2216" };

const PALETTE = `:root {
  --p-bg: #2b2216; --p-surface: #382d1e; --p-ink: #e4e2da; --p-muted: #a39a8b;
  --p-accent: #bda38b; --p-accent-ink: #2b2216; --p-action: #bda38b; --p-action-ink: #2b2216;
  --p-inv-bg: #bda38b; --p-inv-surface: #af9781; --p-inv-ink: #111111; --p-inv-muted: #36312c;
  --p-inv-accent: #111111; --p-inv-accent-ink: #bda38b; --p-inv-action: #111111; --p-inv-action-ink: #bda38b;
  --font-display: "Geist", system-ui, sans-serif;
  --font-text: "Geist", system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 500;
  --display-tracking: -0.035em;
  --display-tracking-xl: -0.045em;
}`;

const ARROW = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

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
            <a className="nav__logo" href="/"><span className="mark" data-mark="arc" aria-hidden="true"></span>Checkpoint</a>
            <nav className="nav__links" aria-label="Principal">
              <div className="nav__item"><a className="nav__link" href="/#jeux">Serveurs de jeux</a></div>
              <div className="nav__item"><a className="nav__link" href="/#vps">VPS</a></div>
              <div className="nav__item"><a className="nav__link" href="/#supervision">Supervision</a></div>
            </nav>
            <div className="nav__actions">
              <a className="btn btn--primary" href="/commander">Demander un serveur</a>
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
                  <h2 id="close-h">Demander un serveur</h2>
                  <p className="t-lead">Choisissez une offre et laissez vos coordonnées : la demande reçoit une référence tout de suite.</p>
                </div>
                <a className="btn btn--primary" href="/commander">Demander un serveur{ARROW}</a>
              </div>
              <p className="close__word" aria-hidden="true">Checkpoint</p>
            </div>
            <div className="closing__links">
              <div className="grid">
                <div className="span-6 stack-4">
                  <a className="nav__logo" href="/"><span className="mark" data-mark="arc" aria-hidden="true"></span>Checkpoint</a>
                  <p className="footer__lede">Hébergement de serveurs de jeux et de VPS, une marque de JCorp.</p>
                </div>
                <div className="span-3 footer__col"><h3>Offres</h3><ul><li><a href="/offres#jeux">Serveurs de jeux</a></li><li><a href="/offres#vps">VPS</a></li></ul></div>
                <div className="span-3 footer__col"><h3>Service</h3><ul><li><a href="/#supervision">Supervision</a></li><li><a href="/commander">Demande</a></li></ul></div>
              </div>
              <div className="footer__legal">
                <span>&copy; 2026 JCorp · version {pkg.version} · projet de démonstration, aucun paiement</span>
                <a className="credits" href="/credits">Photographie via Wikimedia Commons</a>
              </div>
            </div>
          </div>
        </footer>

        <script type="module" src="/assets/system.js" defer />
        <script type="module" src="/assets/motion/motion.js" defer />
        <script type="module" src="/assets/layout/layout.js" defer />
      </body>
    </html>
  );
}
