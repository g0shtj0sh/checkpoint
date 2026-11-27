import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ARTICLES } from "@/lib/contenus";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: ARTICLES.find((a) => a.slug === slug)?.titre ?? "Article introuvable" };
}

export default async function Article({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <main id="top">
      <article className="section" aria-labelledby="art-h">
        <div className="wrap stack-6" style={{ maxWidth: 760 }}>
          <p className="t-small muted">{new Date(a.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
          <h1 id="art-h">{a.titre}</h1>
          <p className="t-lead">{a.resume}</p>
          <div className="illu"><img src={a.image} alt="" width={960} height={640} fetchPriority="high" /></div>
          {a.corps.map((p) => <p key={p}>{p}</p>)}
          <p><a className="link" href="/blog">Tous les articles</a></p>
        </div>
      </article>
    </main>
  );
}
