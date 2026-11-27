import type { Metadata } from "next";
import { prixEuros } from "@/lib/catalogue";
import { SERVEURS, dateCourte } from "@/lib/espace";

export const metadata: Metadata = { title: "Serveurs" };

export default function Serveurs() {
  return (
    <>
      <header className="ec-tete">
        <div><h1>Serveurs</h1><p className="ec-sous">Cliquez sur un serveur pour ouvrir son panel d&apos;administration.</p></div>
        <a className="btn btn--primary" href="/serveur-de-jeux">Ajouter un serveur</a>
      </header>
      <div className="ec-carte">
        <table className="ec-table">
          <thead><tr><th>Serveur</th><th>Offre</th><th>Adresse</th><th>État</th><th>Renouvellement</th><th>Prix</th></tr></thead>
          <tbody>
            {SERVEURS.map((s) => (
              <tr key={s.id}>
                <td><a className="ec-cellule-serveur" href={`/espace-client/serveurs/${s.id}`}><img src={`/images/jeux/${s.jeu}-480.jpg`} alt="" width={48} height={32} /><b>{s.nom}</b></a></td>
                <td>{s.offre}</td>
                <td className="ec-mono">{s.adresse}:{s.port}</td>
                <td><span className="ec-etat ec-etat--ok"><span />En ligne</span></td>
                <td>{dateCourte(s.renouvellement)}</td>
                <td>{prixEuros(s.prix)} / mois</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
