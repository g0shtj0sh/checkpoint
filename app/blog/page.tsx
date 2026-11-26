import type { Metadata } from "next";
import { ARTICLES } from "@/lib/contenus";

export const metadata: Metadata = { title: "Blog" };

const date = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default function Blog() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="blog-h">
        <div className="wrap stack-6">
          <div className="section-head"><h1 id="blog-h">Le blog Checkpoint</h1><p>Guides pour héberger et surveiller un serveur de jeu.</p></div>
          <div className="grid">
            {ARTICLES.map((a) => (
              <a key={a.slug} className="card span-4 stack-4" href={`/blog/${a.slug}`}>
                <p className="t-small muted">{date(a.date)}</p>
                <h2 className="t-card">{a.titre}</h2>
                <p>{a.resume}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
