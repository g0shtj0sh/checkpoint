import type { Metadata } from "next";
import { Suspense } from "react";
import { CLIENT } from "@/lib/espace";
import { Icone, NavClient } from "./nav";
import "./espace.css";

export const metadata: Metadata = { title: { default: "Espace client", template: "%s · Espace client Checkpoint" }, robots: { index: false } };

// The customer area: a web app, the navigation on the left and the current page on the right
export default function LayoutEspaceClient({ children }: { children: React.ReactNode }) {
  return (
    <div className="ec">
      <aside className="ec-barre">
        <a className="ec-logo" href="/espace-client" aria-label="Espace client Checkpoint">
          <svg viewBox="52 36 152 176" aria-hidden="true"><path fill="var(--ink)" d="M52 48a12 12 0 0 1 24 0v152a12 12 0 0 1-24 0z" /><path fill="var(--accent)" d="M84 40h60v44H84zM144 84h60v44h-60z" /></svg>
          <span>Checkpoint</span>
        </a>
        <Suspense fallback={<nav className="ec-nav" aria-label="Espace client" />}><NavClient /></Suspense>
        <div className="ec-compte">
          <span className="ec-avatar" aria-hidden="true">{CLIENT.prenom[0]}{CLIENT.nom[0]}</span>
          <span><b>{CLIENT.prenom} {CLIENT.nom}</b><small>Compte de démonstration</small></span>
        </div>
        <a className="ec-retour" href="/"><Icone nom="retour" />Retour au site</a>
      </aside>
      <main className="ec-page" id="top">{children}</main>
    </div>
  );
}
