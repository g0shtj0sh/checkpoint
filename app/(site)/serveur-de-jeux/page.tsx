import { connection } from "next/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { JEUX, PRIX_MIN_JEU } from "@/lib/catalogue";
import { listerJeux } from "@/lib/offres";
import { CarteJeu, NoteClients } from "@/app/_ui";

export const metadata: Metadata = { title: `Serveurs de jeux : ${JEUX.filter((j) => !j.bientot).length} jeux à partir de ${PRIX_MIN_JEU}${"\u00a0"}par${"\u00a0"}mois` };

async function Grille() {
  await connection(); // the database is read at request time, never during the build
  let jeux;
  try {
    jeux = await listerJeux();
  } catch (e) {
    console.error("Liste des jeux indisponible :", e);
    return <p>La liste des jeux est momentanément indisponible : la base de données ne répond pas.</p>;
  }
  return <div className="grid grille-jeux">{jeux.map((j) => <CarteJeu key={j.slug} jeu={j} />)}</div>;
}

export default function TousLesJeux() {
  const dispo = JEUX.filter((j) => !j.bientot).length;
  return (
    <main id="top">
      <section className="section" aria-labelledby="jeux-h">
        <div className="wrap stack-6">
          <div className="section-head">
            <p className="hero-notice">{dispo} jeux disponibles, {JEUX.length - dispo} en préparation</p>
            <h1 id="jeux-h">Serveurs de jeux à partir de {PRIX_MIN_JEU}&nbsp;par&nbsp;mois</h1>
            <p>Choisissez un jeu : chaque serveur est livré en moins d&apos;une minute, avec le panel, l&apos;anti‑DDoS et le support inclus.</p>
            <NoteClients />
          </div>
          <Suspense fallback={<p className="t-small muted" role="status">Chargement des jeux…</p>}>
            <Grille />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
