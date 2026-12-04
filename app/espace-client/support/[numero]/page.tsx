import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { dateHeure, dateLongue, initiales, pluriel } from "@/lib/format";
import { lireTicket } from "@/lib/support";
import { basculerStatut } from "../actions";
import { FormulaireReponse } from "../formulaires";

export async function generateMetadata({ params }: PageProps<"/espace-client/support/[numero]">): Promise<Metadata> {
  const { numero } = await params;
  return { title: `Ticket ${numero}` };
}

async function Conversation({ params }: { params: Promise<{ numero: string }> }) {
  const { numero } = await params;
  if (!/^T-\d{4,6}$/.test(numero)) notFound();
  const r = await lireTicket(numero);
  if (!r) notFound();
  const { ticket, messages } = r;
  const resolu = ticket.statut === "Résolu";
  return (
    <>
      <header className="ec-tete">
        <div>
          <Link className="pn-fil" href="/espace-client/support">← Support</Link>
          <h1>{ticket.sujet}</h1>
          <p className="ec-sous">{ticket.numero} · ouvert le {dateLongue(ticket.cree_le)} · {pluriel(messages.length, "message")}</p>
        </div>
        <div className="pn-alim">
          <em className={resolu ? "ec-pastille ec-pastille--ok" : "ec-pastille ec-pastille--attente"}>{ticket.statut}</em>
          <form action={basculerStatut}>
            <input type="hidden" name="numero" value={ticket.numero} />
            <input type="hidden" name="statut" value={resolu ? "Ouvert" : "Résolu"} />
            <button className="btn btn--secondary pn-btn" type="submit">{resolu ? "Rouvrir le ticket" : "Marquer comme résolu"}</button>
          </form>
        </div>
      </header>

      <section className="ec-carte ec-fil-discussion" aria-label="Conversation">
        <ol>
          {messages.map((m) => m.auteur === "systeme" ? (
            <li key={m.id} className="ec-msg ec-msg--systeme"><span>{m.texte}</span><time dateTime={m.cree_le}>{dateHeure(m.cree_le)}</time></li>
          ) : (
            <li key={m.id} className={`ec-msg ec-msg--${m.auteur}`}>
              <div className="ec-msg__tete"><span className="ec-avatar" aria-hidden="true">{initiales(m.nom)}</span><b>{m.nom}</b><time dateTime={m.cree_le}>{dateHeure(m.cree_le)}</time></div>
              <p>{m.texte}</p>
            </li>
          ))}
        </ol>
        <div id="fin" />
        <FormulaireReponse numero={ticket.numero} resolu={resolu} />
      </section>
      <p className="ec-note">Les messages ne sont jamais supprimés : la conversation reste consultable, même une fois le ticket résolu.</p>
    </>
  );
}

export default function PageTicket({ params }: PageProps<"/espace-client/support/[numero]">) {
  return (
    <Suspense fallback={<p className="ec-muted" role="status">Chargement de la conversation…</p>}>
      <Conversation params={params} />
    </Suspense>
  );
}
