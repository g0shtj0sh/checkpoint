import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Kit } from "./kit";
import { FondVivant } from "./_vivant";

export const metadata: Metadata = {
  title: { default: "Checkpoint : hébergeur de serveurs de jeux et de VPS", template: "%s · Checkpoint" },
  description:
    "Serveurs Minecraft, FiveM, Rust, Palworld, ARK et 12 autres jeux, VPS Linux et Windows, et bots Discord, à partir de 2,99 € par mois.",
  openGraph: {
    type: "website",
    title: "Checkpoint : serveurs de jeux et VPS",
    description: "17 jeux, 2 VPS, livraison en 60 secondes, à partir de 2,99 € par mois.",
  },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "48x48" }], apple: "/apple-touch-icon.png" },
  manifest: "/site.webmanifest",
  other: { "site-kind": "software", "page-type": "software" },
};

export const viewport: Viewport = { themeColor: "#17120c" };

// Geist served by the site itself (next/font downloads it at build time): no visitor IP is sent to Google
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

const PALETTE = `:root {
  --p-bg: #17120c; --p-surface: #221a12; --p-ink: #ece6dc; --p-muted: #a69a8a;
  --p-accent: #c9a582; --p-accent-ink: #17120c; --p-action: #c9a582; --p-action-ink: #17120c;
  --p-inv-bg: #c9a582; --p-inv-surface: #bb9874; --p-inv-ink: #111111; --p-inv-muted: #3a3129;
  --p-inv-accent: #111111; --p-inv-accent-ink: #c9a582; --p-inv-action: #111111; --p-inv-action-ink: #c9a582;
  --font-display: var(--font-geist), system-ui, sans-serif;
  --font-text: var(--font-geist), system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 500;
  --display-tracking: -0.035em;
  --display-tracking-xl: -0.045em;
}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${geist.variable} ${geistMono.variable}`} data-type="software" data-ground="sand" data-radius="soft" data-buttons="solid" data-motion suppressHydrationWarning>
      <head>
        {/* deal (taste-skill): kind software · palette walnut-tan · type geist · hero split · nav-cards ·
            footer-dark · close-word · rhythm surface-pairs · buttons solid · mark arc · moment word-highlight */}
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
              "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)",
          }}
        />
        <link rel="modulepreload" href="/assets/moments/moments.js" />
        <link rel="modulepreload" href="/assets/moments/lib.js" />
        <link rel="modulepreload" href="/assets/moments/word-highlight/moment.js" />
      </head>
      <body suppressHydrationWarning>
        {children}

        <Kit />
        <FondVivant />
      </body>
    </html>
  );
}
