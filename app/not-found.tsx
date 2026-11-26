import Link from "next/link";

export default function PageIntrouvable() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-32 text-center">
      <p className="font-mono text-sm text-accent">Erreur 404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Ce checkpoint n&apos;existe pas</h1>
      <p className="mt-3 text-doux">La page demandée est introuvable.</p>
      <Link href="/" className="mt-8 inline-block rounded-xl bg-accent px-6 py-3 font-medium text-fond hover:bg-accent/90">
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
