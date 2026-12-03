import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { prixEuros } from "@/lib/catalogue";
import { dateCourte } from "@/lib/espace";
import { listerFactures } from "@/lib/serveurs";

export const metadata: Metadata = { title: "Factures" };

async function Liste() {
  await connection(); // lecture en base à la requête, jamais pendant le build
  let factures;
  try {
    factures = await listerFactures();
  } catch (e) {
    console.error("Factures indisponibles :", e);
    factures = null;
  }
  if (!factures) return <p className="ec-muted">Les factures sont momentanément indisponibles : la base de données ne répond pas.</p>;
  if (!factures.length) {
    return (
      <div className="ec-carte">
        <p className="ec-muted">Aucune facture : elles apparaissent ici dès qu&apos;une commande est payée.</p>
        <div className="btn-row"><a className="btn btn--primary" href="/serveur-de-jeux">Commander un serveur</a></div>
      </div>
    );
  }
  const total = factures.reduce((t, f) => t + f.total_mensuel, 0);
  return (
    <>
      <div className="ec-tuiles ec-tuiles--3">
        <div className="ec-tuile"><span>Total payé</span><b>{prixEuros(total)}</b><small>{factures.length} facture{factures.length > 1 ? "s" : ""}</small></div>
        <div className="ec-tuile"><span>Dernier moyen de paiement</span><b>{factures[0].moyen_paiement ?? "—"}</b><small>paiement simulé</small></div>
        <div className="ec-tuile"><span>Dernière facture</span><b>{prixEuros(factures[0].total_mensuel)}</b><small>le {dateCourte(factures[0].paye_le)}</small></div>
      </div>
      <div className="ec-carte">
        <table className="ec-table">
          <thead><tr><th>Facture</th><th>Date</th><th>Libellé</th><th>Commande</th><th>Montant TTC</th><th>État</th></tr></thead>
          <tbody>
            {factures.map((f) => (
              <tr key={f.facture}>
                <td className="ec-mono">{f.facture}</td>
                <td>{dateCourte(f.paye_le)}</td>
                <td><a className="link" href={`/espace-client/serveurs/${f.serveur}`}>{f.nom}</a></td>
                <td className="ec-mono">{f.reference}</td>
                <td>{prixEuros(f.total_mensuel)}</td>
                <td><em className="ec-pastille ec-pastille--ok">Payée</em></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function Factures() {
  return (
    <>
      <header className="ec-tete">
        <div><h1>Factures</h1><p className="ec-sous">Les factures sont conservées dix ans, comme l&apos;exige le Code de commerce.</p></div>
      </header>
      <Suspense fallback={<p className="ec-muted" role="status">Chargement des factures…</p>}>
        <Liste />
      </Suspense>
      <p className="ec-note">Projet de démonstration : les paiements sont simulés et rien n&apos;est prélevé.</p>
    </>
  );
}
