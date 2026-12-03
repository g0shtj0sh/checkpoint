import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JEUX_SERVEUR, lireServeur, type Serveur } from "@/lib/serveurs";
import { Panel } from "./panel";

export async function generateMetadata({ params }: PageProps<"/espace-client/serveurs/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: `Serveur ${id}` };
}

async function Contenu({ params }: { params: Promise<{ id: string }> }) {
  await connection(); // lecture en base à la requête, jamais pendant le build
  const { id } = await params;
  let s: Serveur | null = null;
  let panne = false;
  try {
    s = await lireServeur(id);
  } catch (e) {
    console.error("Serveur indisponible :", e);
    panne = true;
  }
  if (panne) return <p className="ec-muted">Le panel est momentanément indisponible : la base de données ne répond pas.</p>;
  if (!s) notFound();
  return <Panel id={s.id} initial={{ ...s, jeuNom: JEUX_SERVEUR[s.jeu]?.nom ?? s.jeu }} />;
}

export default function PageServeur({ params }: PageProps<"/espace-client/serveurs/[id]">) {
  return (
    <Suspense fallback={<p className="ec-muted" role="status">Chargement du panel…</p>}>
      <Contenu params={params} />
    </Suspense>
  );
}
