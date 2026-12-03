import type { Metadata } from "next";
import { Suspense } from "react";
import { prixEuros } from "@/lib/catalogue";
import { lireDemande } from "@/lib/offres";
import { serveurDeCommande } from "@/lib/serveurs";

export const metadata: Metadata = { title: "Commande confirmée" };

async function Confirmation({ searchParams }: { searchParams: Promise<{ ref?: string | string[] }> }) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && /^CP-[0-9A-F]{8}$/.test(ref) ? ref : null;
  const d = reference ? await lireDemande(reference) : null;
  if (!d || d.statut !== "payee") {
    return (
      <div className="section-head">
        <h1>Commande en attente de paiement</h1>
        <p>Cette commande n&apos;est pas encore réglée.</p>
        {d && <div className="btn-row"><a className="btn btn--primary" href={`/commander/paiement?ref=${d.reference}`}>Payer la commande</a></div>}
      </div>
    );
  }
  const serveur = await serveurDeCommande(d.reference);
  return (
    <div className="grid grid--top">
      <div className="span-5 section-head">
        <h1>Commande confirmée</h1>
        <p>Paiement accepté par {d.moyen_paiement}. Projet de démonstration : rien n&apos;a été débité.{serveur ? " Votre serveur est en cours de création : suivez son installation en direct dans le panel." : ""}</p>
        <div className="btn-row">
          {serveur ? <a className="btn btn--primary" href={`/espace-client/serveurs/${serveur}`}>Ouvrir le panel du serveur</a> : <a className="btn btn--primary" href="/espace-client">Aller à mon espace client</a>}
          <a className="btn btn--secondary" href="/serveur-de-jeux">Voir les autres jeux</a>
        </div>
      </div>
      <div className="span-6 start-7">
        <ul className="rows rows--spec">
          <li><span className="rows__name">Commande</span><span className="rows__value">{d.reference}</span></li>
          <li><span className="rows__name">Facture</span><span className="rows__value">{d.facture}</span></li>
          <li><span className="rows__name">Montant</span><span className="rows__value">{prixEuros(d.total_mensuel)} TTC par mois</span></li>
          <li><span className="rows__name">Moyen de paiement</span><span className="rows__value">{d.moyen_paiement}</span></li>
          <li><span className="rows__name">Confirmation envoyée à</span><span className="rows__value">{d.email}</span></li>
        </ul>
      </div>
    </div>
  );
}

export default function PageConfirmation({ searchParams }: PageProps<"/commander/confirmation">) {
  return (
    <main id="top">
      <section className="section" aria-label="Confirmation">
        <div className="wrap">
          <Suspense fallback={<p className="t-small muted" role="status">Chargement…</p>}>
            <Confirmation searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
