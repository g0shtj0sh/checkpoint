import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Ariane, Fleche } from "@/app/_ui";
import { nbsp } from "@/lib/catalogue";
import { ARTICLES } from "@/lib/contenus";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: ARTICLES.find((a) => a.slug === slug)?.titre ?? "Article introuvable" };
}

// The offer each article leads to, shown in a box at its end
const SUITE: Record<string, { titre: string; texte: string; bouton: string; href: string }> = {
  "choisir-la-ram-serveur-minecraft": { titre: "Un serveur Minecraft prêt en une minute", texte: "Choisissez la mémoire, le stockage et la durée : le prix se met à jour à chaque choix.", bouton: "Voir les serveurs Minecraft", href: "/jeux/minecraft" },
  "proteger-son-serveur-ddos": { titre: "L'anti‑DDoS est inclus dans chaque serveur", texte: "Sans option à payer : choisissez votre jeu, la protection est déjà là.", bouton: "Voir les serveurs de jeux", href: "/serveur-de-jeux" },
  "supervision-prometheus-grafana": { titre: "L'état des services, en direct", texte: "La page Statut lit les mesures de Prometheus à chaque chargement.", bouton: "Voir le statut des services", href: "/statut" },
};

export default async function Article({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) notFound();
  const suite = SUITE[a.slug] ?? { titre: "Découvrir nos offres", texte: "Serveurs de jeux, VPS et bots Discord, livrés en 60 secondes.", bouton: "Voir les serveurs de jeux", href: "/serveur-de-jeux" };
  return (
    <main id="top">
      <article className="section" aria-labelledby="art-h">
        <div className="wrap stack-6" style={{ maxWidth: 760 }}>
          <Ariane chemin={[["Blog", "/blog"], [a.titre]]} />
          <p className="t-small muted">{new Date(a.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
          <h1 id="art-h">{a.titre}</h1>
          <p className="t-lead">{nbsp(a.resume)}</p>
          <div className="illu illu--bandeau"><img src={a.image} alt="" width={960} height={640} fetchPriority="high" /></div>
          {a.corps.map((p) => <p key={p}>{nbsp(p)}</p>)}
          <aside className="card suite-article">
            <h2 className="t-card">{suite.titre}</h2>
            <p>{nbsp(suite.texte)}</p>
            <a className="btn btn--primary" href={suite.href}>{suite.bouton}<Fleche /></a>
          </aside>
          <p><a className="link" href="/blog">Tous les articles</a></p>
        </div>
      </article>
    </main>
  );
}
