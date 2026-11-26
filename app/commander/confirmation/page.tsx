import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Demande enregistrée" };

async function Reference({ searchParams }: { searchParams: Promise<{ ref?: string | string[] }> }) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && /^CP-[0-9A-F]{8}$/.test(ref) ? ref : null;
  return reference ? (
    <p className="mt-6 inline-block rounded-xl border border-accent/40 bg-accent/10 px-5 py-3 font-mono text-lg text-accent">
      {reference}
    </p>
  ) : null;
}

export default function PageConfirmation({ searchParams }: PageProps<"/commander/confirmation">) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent/15 text-2xl text-accent">✓</div>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">Demande enregistrée</h1>
      <p className="mt-3 text-doux">Votre demande a bien été reçue. Conservez sa référence :</p>
      <Suspense fallback={<div className="mx-auto mt-6 h-12 w-48 animate-pulse rounded-xl bg-carte" />}>
        <Reference searchParams={searchParams} />
      </Suspense>
      <p className="mt-8 rounded-xl border border-bord bg-carte px-5 py-4 text-sm text-doux">
        Ceci est une démonstration : aucun serveur n&apos;est créé et aucun paiement n&apos;est demandé.
      </p>
      <Link href="/offres" className="mt-8 inline-block text-sm text-accent hover:underline">
        Retour aux offres
      </Link>
    </div>
  );
}
