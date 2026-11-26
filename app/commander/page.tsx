import type { Metadata } from "next";
import { Suspense } from "react";
import { prixEuros } from "@/lib/catalogue";
import { devis } from "@/lib/tarif";
import { Formulaire } from "./formulaire";

export const metadata: Metadata = { title: "Finaliser ma demande" };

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
          <a className="btn btn--primary" href="/serveur-de-jeux">Voir les jeux</a>
          <a className="btn btn--secondary" href="/vps">Comparer les VPS</a>
        </div>
      </div>
    );
  }
  return (
    <div className="grid grid--top">
      <div className="span-5 stack-6">
        <div className="section-head"><h1>Finaliser ma demande</h1><p>Vérifiez la configuration, puis laissez un nom et une adresse e-mail.</p></div>
        <div className="card recap">
          <h2 className="t-card">{d.titre}</h2>
          <ul className="rows rows--spec">
            {d.lignes.map((l) => <li key={l.libelle}><span className="rows__name">{l.libelle}</span><span className="rows__value">{l.valeur}</span></li>)}
          </ul>
          <p className="recap__prix">{prixEuros(d.mensuel)} <span className="t-small muted">TTC par mois</span></p>
        </div>
      </div>
      <div className="span-6 start-7"><Formulaire produit={d.produit} parametres={d.parametres} /></div>
    </div>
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
