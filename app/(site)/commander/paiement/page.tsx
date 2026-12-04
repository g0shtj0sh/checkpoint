import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prixEuros } from "@/lib/catalogue";
import { lireDemande } from "@/lib/offres";
import { devis } from "@/lib/tarif";
import { payer } from "../actions";
import { Etapes, LienModifier, TotalAujourdhui } from "../_etapes";
import { BoutonPayer } from "../bouton-payer";

export const metadata: Metadata = { title: "Paiement" };

const MOYENS = ["Carte bancaire", "Apple Pay", "Google Pay"];

async function Paiement({ searchParams }: { searchParams: Promise<{ ref?: string | string[] }> }) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && /^CP-[0-9A-F]{8}$/.test(ref) ? ref : null;
  const d = reference ? await lireDemande(reference) : null;
  if (!d) {
    return (
      <div className="section-head">
        <h1>Commande introuvable</h1>
        <p>Cette référence ne correspond à aucune commande. Recommencez depuis le catalogue.</p>
        <div className="btn-row"><Link className="btn btn--primary" href="/serveur-de-jeux">Voir les jeux</Link></div>
      </div>
    );
  }
  if (d.statut === "payee") {
    return (
      <div className="section-head">
        <h1>Commande déjà payée</h1>
        <p>La commande {d.reference} est réglée.</p>
        <div className="btn-row"><Link className="btn btn--primary" href={`/commander/confirmation?ref=${d.reference}`}>Voir la confirmation</Link></div>
      </div>
    );
  }
  const recap = devis(d.produit, d.configuration);
  const montant = prixEuros(d.total_mensuel);
  return (
    <>
      <Etapes actuelle={3} />
      <div className="grid grid--top">
        <div className="span-5 stack-6">
          <div className="section-head">
            <h1>Paiement</h1>
            <p>Dernière étape : choisissez un moyen de paiement. Vérifiez le récapitulatif avant de payer.</p>
          </div>
          <LienModifier produit={d.produit} parametres={d.configuration} />
          <div className="card recap cmd-recap">
            <h2 className="t-card">{recap?.titre ?? d.produit}</h2>
            <ul className="rows rows--spec">
              {recap?.lignes.map((l) => <li key={l.libelle}><span className="rows__name">{l.libelle}</span><span className="rows__value">{l.valeur}</span></li>)}
              <li><span className="rows__name">Commande</span><span className="rows__value">{d.reference}</span></li>
              <li><span className="rows__name">E-mail</span><span className="rows__value">{d.email}</span></li>
            </ul>
            {recap ? <TotalAujourdhui produit={d.produit} duree={recap.duree} montant={montant} /> : (
              <div className="cmd-total"><span className="cmd-total__lib">Total aujourd&apos;hui</span><p className="recap__prix">{montant} <small>TTC</small></p></div>
            )}
          </div>
        </div>
        <form action={payer} className="span-6 start-7 stack-6 paiement">
          <input type="hidden" name="reference" value={d.reference} />
          <fieldset className="choix">
            <legend>Moyen de paiement</legend>
            {MOYENS.map((m, i) => (
              <label key={m} className="moyen"><input type="radio" name="moyen" value={m} defaultChecked={i === 0} required /> <span>{m}</span></label>
            ))}
          </fieldset>
          <p className="t-small muted">
            Paiement simulé pour la démonstration : aucun numéro de carte n&apos;est demandé et rien n&apos;est débité. En production, la saisie se ferait sur la
            page sécurisée d&apos;un prestataire de paiement certifié PCI DSS, avec l&apos;authentification forte 3-D Secure, et Checkpoint ne verrait jamais les données de carte.
          </p>
          <div className="btn-row"><BoutonPayer montant={montant} /></div>
        </form>
      </div>
    </>
  );
}

export default function PagePaiement({ searchParams }: PageProps<"/commander/paiement">) {
  return (
    <main id="top">
      <section className="section" aria-label="Paiement">
        <div className="wrap">
          <Suspense fallback={<p className="t-small muted" role="status">Chargement…</p>}>
            <Paiement searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
