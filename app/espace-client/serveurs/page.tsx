import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { dateJour } from "@/lib/format";
import { JEUX_SERVEUR, STATUTS, adresse, listerServeurs } from "@/lib/serveurs";

export const metadata: Metadata = { title: "Serveurs" };

async function Liste() {
  await connection(); // lecture en base à la requête, jamais pendant le build
  let serveurs;
  try {
    serveurs = await listerServeurs();
  } catch (e) {
    console.error("Serveurs indisponibles :", e);
    serveurs = null;
  }
  if (!serveurs) return <p className="ec-muted">Vos serveurs sont momentanément indisponibles : la base de données ne répond pas.</p>;
  if (!serveurs.length) {
    return (
      <div className="ec-carte ec-vide">
        <p className="ec-muted">Aucun serveur pour l&apos;instant. Choisissez un jeu : le serveur est créé dès le paiement et apparaît ici.</p>
        <Link className="link" href="/serveur-de-jeux">Voir les jeux disponibles</Link>
      </div>
    );
  }
  return (
    <div className="ec-carte">
      <table className="ec-table">
        <thead><tr><th>Serveur</th><th>Jeu</th><th>Adresse</th><th>État</th><th>Créé le</th></tr></thead>
        <tbody>
          {serveurs.map((s) => {
            const st = STATUTS[s.statut] ?? STATUTS.erreur;
            return (
              <tr key={s.id}>
                <td><Link className="ec-cellule-serveur" href={`/espace-client/serveurs/${s.id}`}><img src={`/images/jeux/${s.jeu}-480.jpg`} alt="" width={48} height={32} /><b>{s.nom}</b></Link></td>
                <td>{JEUX_SERVEUR[s.jeu]?.nom ?? s.jeu}</td>
                <td className="ec-mono">{adresse(s.port) ?? "attribution en cours"}</td>
                <td><span className={`ec-etat ec-etat--${st.classe}`}><span />{st.libelle}</span></td>
                <td>{dateJour(s.cree_le)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function Serveurs() {
  return (
    <>
      <header className="ec-tete">
        <div><h1>Serveurs</h1><p className="ec-sous">Cliquez sur un serveur pour ouvrir son panel d&apos;administration.</p></div>
        <Link className="btn btn--primary" href="/serveur-de-jeux">Commander un serveur</Link>
      </header>
      <Suspense fallback={<p className="ec-muted" role="status">Chargement des serveurs…</p>}>
        <Liste />
      </Suspense>
    </>
  );
}
