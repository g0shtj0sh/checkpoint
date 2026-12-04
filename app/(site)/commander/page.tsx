import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prixEuros } from "@/lib/catalogue";
import { devis } from "@/lib/tarif";
import { Etapes, LienModifier, TotalAujourdhui } from "./_etapes";
import { Formulaire } from "./formulaire";

export const metadata: Metadata = { title: "Vos coordonnées" };

async function Commande({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const p: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) if (typeof v === "string") p[k] = v;
  const d = p.produit ? devis(p.produit, p) : null;
  if (!d) {
    return (
      <div className="section-head">
        <h1>Choisir une offre</h1>
        <p>Aucune offre n&apos;est sélectionnée. Configurez d&apos;abord votre serveur depuis le catalogue.</p>
        <div className="btn-row">
          <Link className="btn btn--primary" href="/serveur-de-jeux">Voir les jeux</Link>
          <Link className="btn btn--secondary" href="/vps">Comparer les VPS</Link>
        </div>
      </div>
    );
  }
  return (
    <>
      <Etapes actuelle={2} />
      <div className="grid grid--top">
        <div className="span-5 stack-6">
          <div className="section-head">
            <h1>Vos coordonnées</h1>
            <p>Vérifiez votre configuration, puis indiquez votre nom et votre adresse e-mail. Le paiement est l&apos;étape suivante.</p>
          </div>
          <LienModifier produit={d.produit} parametres={d.parametres} />
          <div className="card recap cmd-recap">
            <h2 className="t-card">{d.titre}</h2>
            <ul className="rows rows--spec">
              {d.lignes.map((l) => <li key={l.libelle}><span className="rows__name">{l.libelle}</span><span className="rows__value">{l.valeur}</span></li>)}
            </ul>
            <TotalAujourdhui produit={d.produit} duree={d.duree} montant={prixEuros(d.mensuel)} />
          </div>
        </div>
        <div className="span-6 start-7"><Formulaire produit={d.produit} parametres={d.parametres} /></div>
      </div>
    </>
  );
}

export default function PageCommander({ searchParams }: PageProps<"/commander">) {
  return (
    <main id="top">
      <section className="section" aria-label="Demande">
        <div className="wrap">
          <Suspense fallback={<p className="t-small muted" role="status">Chargement…</p>}>
            <Commande searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
