import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { DUREES } from "@/lib/catalogue";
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
  if (!serveurs.length) {
    return (
      <div className="ec-vide">
        <p className="ec-muted">Aucun abonnement en cours : vous n&apos;avez rien à résilier.</p>
        <Link className="link" href="/serveur-de-jeux">Voir les jeux disponibles</Link>
      </div>
    );
  }
  // renouvellement : la durée d'engagement choisie (1, 3, 6 ou 12 mois) après la création
  const renouv = (iso: string, duree?: string) => { const d = new Date(iso); d.setMonth(d.getMonth() + (DUREES.find((x) => x.cle === duree)?.mois ?? 1)); return d.toISOString(); };
  return <Resiliation serveurs={serveurs.map((s) => ({ id: s.id, nom: s.nom, renouvellement: renouv(s.cree_le, s.configuration.duree) }))} />;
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
          <div className="btn-row"><button className="btn btn--secondary" type="button" disabled title="Non disponible dans la démonstration">Télécharger mes données</button><Link className="btn btn--secondary" href="/confidentialite">Politique de confidentialité</Link></div>
        </section>
        <section className="ec-carte" aria-labelledby="r-h">
          <div className="ec-carte__tete"><h2 id="r-h">Résilier un abonnement</h2></div>
          <Suspense fallback={<p className="ec-muted" role="status">Chargement…</p>}><ListeResiliation /></Suspense>
        </section>
      </div>
    </>
  );
}
