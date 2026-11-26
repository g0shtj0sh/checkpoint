import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import pkg from "../package.json";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Checkpoint — Serveurs de jeux", template: "%s | Checkpoint" },
  description:
    "Checkpoint, l'hébergement de serveurs de jeux et de VPS de JCorp. Site de démonstration d'un projet BTS SIO SISR.",
};

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-fond">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
          <path d="M5 21V4M5 4h11l-2 4 2 4H5" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="text-lg">Checkpoint</span>
    </Link>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <div className="border-b border-bord bg-violet/10 px-4 py-2 text-center text-xs text-doux">
          Site de démonstration d&apos;un projet BTS SIO SISR : aucune commande, aucun paiement réel.
        </div>
        <header className="sticky top-0 z-20 border-b border-bord bg-fond/80 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Logo />
            <div className="flex items-center gap-6 text-sm text-doux">
              <Link href="/offres" className="hover:text-texte">Offres</Link>
              <Link
                href="/commander"
                className="rounded-lg bg-accent px-4 py-2 font-medium text-fond hover:bg-accent/90"
              >
                Demander un serveur
              </Link>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-bord">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-doux sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 JCorp — Checkpoint</p>
            <p className="font-mono text-xs">Version {pkg.version}</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
