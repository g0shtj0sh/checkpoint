import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVEURS, trouverServeur } from "@/lib/espace";
import { Panel } from "./panel";

export function generateStaticParams() {
  return SERVEURS.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/espace-client/serveurs/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: trouverServeur(id)?.nom ?? "Serveur introuvable" };
}

export default async function PageServeur({ params }: PageProps<"/espace-client/serveurs/[id]">) {
  const { id } = await params;
  const s = trouverServeur(id);
  if (!s) notFound();
  return <Panel serveur={s} />;
}
