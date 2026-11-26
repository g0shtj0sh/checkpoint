import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listerOffres } from "@/lib/offres";
import { Attente, BaseIndisponible, ListeOffres } from "../_composants";

export const metadata: Metadata = { title: "Offres et prix" };

async function Catalogue() {
  await connection(); // read on every request, never during the build
  let offres;
  try {
    offres = await listerOffres();
  } catch (e) {
    console.error("Catalogue indisponible :", e);
    return <BaseIndisponible />;
  }
  return (
    <div className="grid grid--top">
      <div className="span-6 stack-4" id="jeux">
        <h2>Serveurs de jeux</h2>
        <ListeOffres offres={offres.filter((o) => o.categorie === "jeu")} />
      </div>
      <div className="span-6 start-7 stack-4" id="vps">
        <h2>VPS Linux</h2>
        <ListeOffres offres={offres.filter((o) => o.categorie === "vps")} />
      </div>
    </div>
  );
}

export default function PageOffres() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="offres-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="offres-h">Offres et prix</h1>
            <p>Huit offres facturées au mois, sans engagement de durée. Chaque serveur est supervisé par Prometheus et Grafana.</p>
          </div>
          <Suspense fallback={<Attente />}>
            <Catalogue />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
