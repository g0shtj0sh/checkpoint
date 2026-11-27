import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { listerTickets } from "@/lib/support";
import { FormulaireNouveauTicket } from "./formulaires";

export const metadata: Metadata = { title: "Support" };

const quand = (iso: string) => new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

async function Liste() {
  await connection(); // the database is read at request time, never during the build
  let tickets;
  try {
    tickets = await listerTickets();
  } catch (e) {
    console.error("Tickets indisponibles :", e);
    return <p className="ec-muted">Les tickets sont momentanément indisponibles : la base de données ne répond pas.</p>;
  }
  if (!tickets.length) return <p className="ec-muted">Aucun ticket pour l&apos;instant.</p>;
  return (
    <ul className="ec-tickets">
      {tickets.map((t) => (
        <li key={t.numero}>
          <a href={`/espace-client/support/${t.numero}`}>
            <span className="ec-tickets__haut"><b>{t.sujet}</b><em className={t.statut === "Résolu" ? "ec-pastille ec-pastille--ok" : "ec-pastille ec-pastille--attente"}>{t.statut}</em></span>
            <span className="ec-tickets__extrait">{t.dernier}</span>
            <small>{t.numero} · {t.messages} messages · mis à jour le {quand(t.maj)}</small>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Support() {
  return (
    <>
      <header className="ec-tete">
        <div><h1>Support</h1><p className="ec-sous">L&apos;équipe répond en français, 7 jours sur 7, en moins de 24 heures. Chaque échange reste consultable dans son ticket.</p></div>
      </header>
      <div className="ec-ticket">
        <section className="ec-carte" aria-labelledby="n-h"><div className="ec-carte__tete"><h2 id="n-h">Nouveau ticket</h2></div><FormulaireNouveauTicket /></section>
        <section className="ec-carte" aria-labelledby="t-h">
          <div className="ec-carte__tete"><h2 id="t-h">Mes tickets</h2></div>
          <Suspense fallback={<p className="ec-muted" role="status">Chargement des tickets…</p>}><Liste /></Suspense>
        </section>
      </div>
    </>
  );
}
