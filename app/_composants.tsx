import Link from "next/link";
import { prix, type Offre } from "@/lib/offres";

export function CarteOffre({ offre }: { offre: Offre }) {
  return (
    <Link
      href={`/offres/${offre.slug}`}
      className="group relative flex flex-col rounded-2xl border border-bord bg-carte p-6 transition hover:-translate-y-0.5 hover:border-accent/60"
    >
      {offre.mis_en_avant && (
        <span className="absolute right-4 top-4 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-medium text-accent">
          Populaire
        </span>
      )}
      <p className="text-xs font-medium uppercase tracking-wider text-violet">
        {offre.categorie === "vps" ? "VPS" : offre.jeu}
      </p>
      <h3 className="mt-1 text-xl font-semibold">{offre.nom}</h3>
      <p className="mt-2 flex-1 text-sm text-doux">{offre.description}</p>
      <Caracteristiques offre={offre} compact />
      <p className="mt-5 text-2xl font-semibold">
        {prix(offre.prix_centimes)}
        <span className="text-sm font-normal text-doux"> / mois</span>
      </p>
    </Link>
  );
}

export function Caracteristiques({ offre, compact = false }: { offre: Offre; compact?: boolean }) {
  const lignes: [string, string][] = [
    ["Processeur", `${offre.cpu} vCPU`],
    ["Mémoire", `${offre.ram_go} Go`],
    ["Stockage NVMe", `${offre.stockage_go} Go`],
  ];
  if (offre.joueurs) lignes.push(["Joueurs", `jusqu'à ${offre.joueurs}`]);
  return (
    <dl className={`mt-4 grid grid-cols-2 gap-3 ${compact ? "text-xs" : "text-sm"}`}>
      {lignes.map(([titre, valeur]) => (
        <div key={titre} className="rounded-lg border border-bord bg-fond/60 px-3 py-2">
          <dt className="text-doux">{titre}</dt>
          <dd className="font-mono font-medium">{valeur}</dd>
        </div>
      ))}
    </dl>
  );
}

export function BaseIndisponible() {
  return (
    <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-6 text-sm">
      <p className="font-medium text-red-300">Catalogue momentanément indisponible.</p>
      <p className="mt-1 text-doux">
        La base de données ne répond pas. Le service a été signalé à l&apos;équipe d&apos;exploitation.
      </p>
    </div>
  );
}

export function Squelette({ lignes = 3 }: { lignes?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: lignes }).map((_, i) => (
        <div key={i} className="h-72 animate-pulse rounded-2xl border border-bord bg-carte" />
      ))}
    </div>
  );
}
