import type { Metadata } from "next";
import { Ariane } from "@/app/_ui";
import { nbsp } from "@/lib/catalogue";
import { ARTICLES } from "@/lib/contenus";

export const metadata: Metadata = { title: "Blog" };

const date = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

// Newest first
const RECENTS = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));

export default function Blog() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="blog-h">
        <div className="wrap stack-6">
          <Ariane chemin={[["Blog"]]} />
          <div className="section-head"><h1 id="blog-h">Le blog Checkpoint</h1><p>Guides pour héberger et surveiller un serveur de jeu.</p></div>
          <div className="grid">
            {RECENTS.map((a) => (
              <a key={a.slug} className="card span-4 stack-4 carte-article" href={`/blog/${a.slug}`}>
                <div className="carte-article__img"><img src={a.image} alt="" width={960} height={640} loading="lazy" /></div>
                <p className="t-small muted">{date(a.date)}</p>
                <h2 className="t-card">{a.titre}</h2>
                <p>{nbsp(a.resume)}</p>
                <span className="link">Lire l&apos;article</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
