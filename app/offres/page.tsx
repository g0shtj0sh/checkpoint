import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listerOffres } from "@/lib/offres";
import { BaseIndisponible, CarteOffre, Squelette } from "../_composants";

export const metadata: Metadata = { title: "Offres" };

async function Catalogue() {
  await connection(); // lu à chaque requête, jamais pendant le build
  let offres;
  try {
    offres = await listerOffres();
  } catch (e) {
    console.error("Catalogue indisponible :", e);
    return <BaseIndisponible />;
  }
  const jeux = offres.filter((o) => o.categorie === "jeu");
  const vps = offres.filter((o) => o.categorie === "vps");
  return (
    <>
      <h2 className="text-xl font-semibold">Serveurs de jeux</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {jeux.map((o) => <CarteOffre key={o.id} offre={o} />)}
      </div>
      <h2 className="mt-16 text-xl font-semibold">VPS</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {vps.map((o) => <CarteOffre key={o.id} offre={o} />)}
      </div>
    </>
  );
}

export default function PageOffres() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Nos offres</h1>
      <p className="mt-3 max-w-2xl text-doux">
        Tous les serveurs incluent la sauvegarde quotidienne et la supervision. Prix indicatifs de démonstration.
      </p>
      <div className="mt-12">
        <Suspense fallback={<Squelette lignes={6} />}>
          <Catalogue />
        </Suspense>
      </div>
    </div>
  );
}
