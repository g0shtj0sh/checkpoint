import type { Metadata } from "next";
import { TICKETS } from "@/lib/espace";
import { NouveauTicket } from "../interactif";

export const metadata: Metadata = { title: "Support" };

export default function Support() {
  return (
    <>
      <header className="ec-tete">
        <div><h1>Support</h1><p className="ec-sous">L&apos;équipe répond en français, 7 jours sur 7, en moins de 24 heures.</p></div>
      </header>
      <div className="ec-grille">
        <section className="ec-carte ec-carte--large" aria-labelledby="t-h">
          <div className="ec-carte__tete"><h2 id="t-h">Mes tickets</h2></div>
          <NouveauTicket tickets={TICKETS} />
        </section>
      </div>
    </>
  );
}
