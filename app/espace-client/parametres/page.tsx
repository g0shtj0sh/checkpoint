import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CLIENT } from "@/lib/espace";
import { listerServeurs } from "@/lib/serveurs";
import { Profil, Resiliation, Securite } from "../interactif";

export const metadata: Metadata = { title: "Paramètres" };

async function ListeResiliation() {
  await connection(); // lecture en base à la requête, jamais pendant le build
  let serveurs;
  try {
    serveurs = await listerServeurs();
  } catch (e) {
    console.error("Serveurs indisponibles :", e);
    serveurs = null;
  }
  if (!serveurs) return <p className="ec-muted">Vos abonnements sont momentanément indisponibles.</p>;
  if (!serveurs.length) return <p className="ec-muted">Aucun abonnement en cours.</p>;
  // renouvellement : un mois après la création (abonnement mensuel)
  const renouv = (iso: string) => { const d = new Date(iso); d.setMonth(d.getMonth() + 1); return d.toISOString(); };
  return <Resiliation serveurs={serveurs.map((s) => ({ id: s.id, nom: s.nom, renouvellement: renouv(s.cree_le) }))} />;
}

export default function Parametres() {
  return (
    <>
      <header className="ec-tete">
        <div><h1>Paramètres</h1><p className="ec-sous">Votre profil, la sécurité du compte, vos données et vos abonnements.</p></div>
      </header>
      <div className="ec-grille">
        <section className="ec-carte" aria-labelledby="p-h"><div className="ec-carte__tete"><h2 id="p-h">Profil</h2></div><Profil client={CLIENT} /></section>
        <section className="ec-carte" aria-labelledby="s-h"><div className="ec-carte__tete"><h2 id="s-h">Sécurité</h2></div><Securite /></section>
        <section className="ec-carte" aria-labelledby="d-h">
          <div className="ec-carte__tete"><h2 id="d-h">Mes données</h2></div>
          <p className="ec-muted">Vous pouvez obtenir une copie de vos données ou demander leur suppression, conformément au RGPD. La réponse est donnée sous un mois.</p>
          <div className="btn-row"><span className="btn btn--secondary is-demo">Télécharger mes données</span><a className="btn btn--secondary" href="/confidentialite">Politique de confidentialité</a></div>
        </section>
        <section className="ec-carte" aria-labelledby="r-h">
          <div className="ec-carte__tete"><h2 id="r-h">Résilier un abonnement</h2></div>
          <Suspense fallback={<p className="ec-muted" role="status">Chargement…</p>}><ListeResiliation /></Suspense>
        </section>
      </div>
    </>
  );
}
