import Link from "next/link";

const JEUX = ["Minecraft", "Rust", "Valheim", "Palworld", "ARK"];

const ATOUTS = [
  ["En ligne en 60 secondes", "Votre serveur est prêt dès la commande validée, sans configuration à faire."],
  ["Sauvegarde quotidienne", "Un checkpoint de votre monde chaque nuit : revenez en arrière en un clic."],
  ["Supervision 24 h/24", "Nos serveurs sont surveillés en permanence ; une panne déclenche une alerte."],
  ["Matériel récent", "Processeurs rapides et stockage NVMe pour des parties sans ralentissement."],
];

export default function Accueil() {
  return (
    <>
      <section className="grille-fond relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32">
          <p className="inline-flex rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
            Hébergement de serveurs de jeux
          </p>
          <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
            Votre partie reprend toujours{" "}
            <span className="bg-gradient-to-r from-accent to-violet bg-clip-text text-transparent">là où vous l&apos;avez laissée</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-doux">
            Checkpoint héberge vos serveurs Minecraft, Rust, Valheim et bien d&apos;autres, ainsi que vos VPS.
            Simple à commander, sauvegardé chaque jour, surveillé en permanence.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/offres" className="rounded-xl bg-accent px-6 py-3 font-medium text-fond hover:bg-accent/90">
              Voir les offres
            </Link>
            <Link href="/commander" className="rounded-xl border border-bord px-6 py-3 font-medium hover:border-accent/60">
              Demander un serveur
            </Link>
          </div>
          <div className="mt-14 flex flex-wrap gap-3 text-sm text-doux">
            {JEUX.map((jeu) => (
              <span key={jeu} className="rounded-lg border border-bord bg-carte/80 px-3 py-1.5">{jeu}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-2xl font-semibold">Pourquoi Checkpoint ?</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ATOUTS.map(([titre, texte]) => (
            <div key={titre} className="rounded-2xl border border-bord bg-carte p-6">
              <div className="h-1 w-10 rounded-full bg-accent" />
              <h3 className="mt-4 font-semibold">{titre}</h3>
              <p className="mt-2 text-sm text-doux">{texte}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
