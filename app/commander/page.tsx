import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listerOffres, prix } from "@/lib/offres";
import { BaseIndisponible } from "../_composants";
import { Formulaire } from "./formulaire";

export const metadata: Metadata = { title: "Demander un serveur" };

async function ChargerFormulaire({ searchParams }: { searchParams: Promise<{ offre?: string | string[] }> }) {
  const { offre } = await searchParams;
  await connection();
  let offres;
  try {
    offres = await listerOffres();
  } catch (e) {
    console.error("Formulaire indisponible :", e);
    return <BaseIndisponible />;
  }
  const choix = offres.map((o) => ({ slug: o.slug, nom: o.nom, prix: prix(o.prix_centimes) }));
  const offreChoisie = typeof offre === "string" && choix.some((o) => o.slug === offre) ? offre : "";
  return <Formulaire offres={choix} offreChoisie={offreChoisie} />;
}

export default function PageCommander({ searchParams }: PageProps<"/commander">) {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Demander un serveur</h1>
      <p className="mt-3 text-doux">
        Choisissez une offre et laissez vos coordonnées : votre demande est enregistrée et une référence vous est donnée.
      </p>
      <div className="mt-10">
        <Suspense fallback={<div className="h-[32rem] animate-pulse rounded-2xl border border-bord bg-carte" />}>
          <ChargerFormulaire searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
