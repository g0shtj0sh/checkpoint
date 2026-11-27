import type { Metadata } from "next";
import { prixEuros } from "@/lib/catalogue";
import { FACTURES, dateCourte } from "@/lib/espace";

export const metadata: Metadata = { title: "Factures" };

export default function Factures() {
  const paye = FACTURES.filter((f) => f.statut === "Payée").reduce((t, f) => t + f.montant, 0);
  return (
    <>
      <header className="ec-tete">
        <div><h1>Factures</h1><p className="ec-sous">Les factures sont conservées dix ans, comme l&apos;exige le Code de commerce.</p></div>
      </header>
      <div className="ec-tuiles ec-tuiles--3">
        <div className="ec-tuile"><span>Payé en 2026</span><b>{prixEuros(paye)}</b><small>{FACTURES.filter((f) => f.statut === "Payée").length} factures</small></div>
        <div className="ec-tuile"><span>Moyen de paiement</span><b>Carte •••• 4242</b><small>expire 12/2028</small></div>
        <div className="ec-tuile"><span>Prochain prélèvement</span><b>{prixEuros(1299)}</b><small>le 14 décembre 2026</small></div>
      </div>
      <div className="ec-carte">
        <table className="ec-table">
          <thead><tr><th>Facture</th><th>Date</th><th>Libellé</th><th>Montant TTC</th><th>État</th><th></th></tr></thead>
          <tbody>
            {FACTURES.map((f) => (
              <tr key={f.numero}>
                <td className="ec-mono">{f.numero}</td>
                <td>{dateCourte(f.date)}</td>
                <td>{f.libelle}</td>
                <td>{prixEuros(f.montant)}</td>
                <td><em className={f.statut === "Payée" ? "ec-pastille ec-pastille--ok" : "ec-pastille"}>{f.statut}</em></td>
                <td>{f.statut === "Payée" ? <span className="ec-muted">PDF (démonstration)</span> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ec-note">Compte de démonstration : ces factures sont fictives et aucun prélèvement n&apos;est effectué.</p>
    </>
  );
}
