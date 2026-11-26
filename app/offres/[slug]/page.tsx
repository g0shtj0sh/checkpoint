import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { prix, trouverOffre } from "@/lib/offres";
import { BaseIndisponible, Caracteristiques } from "../../_composants";

async function FicheOffre({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connection();
  let offre;
  try {
    offre = await trouverOffre(slug);
  } catch (e) {
    console.error("Fiche indisponible :", e);
    return <BaseIndisponible />;
  }
  if (!offre) notFound();

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
      <div>
        <p className="text-sm font-medium uppercase tracking-wider text-violet">
          {offre.categorie === "vps" ? "VPS" : offre.jeu}
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{offre.nom}</h1>
        <p className="mt-4 max-w-2xl text-lg text-doux">{offre.description}</p>
        <h2 className="mt-10 font-semibold">Caractéristiques</h2>
        <Caracteristiques offre={offre} />
        <h2 className="mt-10 font-semibold">Inclus</h2>
        <ul className="mt-3 space-y-2 text-sm text-doux">
          <li>✓ Sauvegarde quotidienne du monde et de la configuration</li>
          <li>✓ Supervision et alerte en cas d&apos;indisponibilité</li>
          <li>✓ Protection contre les attaques par saturation</li>
        </ul>
      </div>
      <aside className="h-fit rounded-2xl border border-bord bg-carte p-6 lg:sticky lg:top-24">
        <p className="text-sm text-doux">À partir de</p>
        <p className="mt-1 text-4xl font-semibold">
          {prix(offre.prix_centimes)}
          <span className="text-base font-normal text-doux"> / mois</span>
        </p>
        <Link
          href={`/commander?offre=${offre.slug}`}
          className="mt-6 block rounded-xl bg-accent px-6 py-3 text-center font-medium text-fond hover:bg-accent/90"
        >
          Demander ce serveur
        </Link>
        <p className="mt-3 text-center text-xs text-doux">Demande simulée, sans paiement.</p>
      </aside>
    </div>
  );
}

export default function PageOffre({ params }: PageProps<"/offres/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <Link href="/offres" className="text-sm text-doux hover:text-texte">← Toutes les offres</Link>
      <div className="mt-8">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl border border-bord bg-carte" />}>
          <FicheOffre params={params} />
        </Suspense>
      </div>
    </div>
  );
}
