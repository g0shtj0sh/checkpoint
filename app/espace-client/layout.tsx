import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CLIENT } from "@/lib/espace";
import { initiales } from "@/lib/format";
import { Icone, NavClient } from "./nav";
import "./espace.css";

export const metadata: Metadata = { title: { default: "Espace client", template: "%s · Espace client Checkpoint" }, robots: { index: false } };

// The customer area: a web app, the navigation on the left and the current page on the right
export default function LayoutEspaceClient({ children }: { children: React.ReactNode }) {
  return (
    <div className="ec">
      <aside className="ec-barre">
        <Link className="ec-logo" href="/" aria-label="Checkpoint, retour au site">
          <svg viewBox="52 36 152 176" aria-hidden="true"><path fill="var(--ink)" d="M52 48a12 12 0 0 1 24 0v152a12 12 0 0 1-24 0z" /><path fill="var(--accent)" d="M84 40h60v44H84zM144 84h60v44h-60z" /></svg>
          <span>Checkpoint</span>
        </Link>
        <Suspense fallback={<nav className="ec-nav" aria-label="Espace client" />}><NavClient /></Suspense>
        <Link className="ec-compte" href="/espace-client/parametres" aria-label="Mon compte : ouvrir les paramètres">
          <span className="ec-avatar" aria-hidden="true">{initiales(`${CLIENT.prenom} ${CLIENT.nom}`)}</span>
          <span><b>{CLIENT.prenom} {CLIENT.nom}</b><small>Compte de démonstration</small></span>
        </Link>
        <Link className="ec-retour" href="/"><Icone nom="retour" />Retour au site</Link>
      </aside>
      <main className="ec-page" id="top">{children}</main>
    </div>
  );
}
