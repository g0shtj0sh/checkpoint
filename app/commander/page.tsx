import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listerOffres, prix } from "@/lib/offres";
import { Attente, BaseIndisponible } from "../_composants";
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
    <main id="top">
      <section className="section" aria-labelledby="commander-h">
        <div className="wrap">
          <div className="grid grid--top">
            <div className="section-head span-5">
              <h1 id="commander-h">Demander un serveur</h1>
              <p>Choisissez l&apos;offre et laissez un nom et une adresse e-mail. La demande reçoit une référence dès l&apos;envoi.</p>
            </div>
            <div className="span-6 start-7">
              <Suspense fallback={<Attente />}>
                <ChargerFormulaire searchParams={searchParams} />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
