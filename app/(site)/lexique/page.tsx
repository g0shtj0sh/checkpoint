import type { Metadata } from "next";
import { LEXIQUE } from "@/lib/contenus";

export const metadata: Metadata = { title: "Lexique de l'hébergement de jeux" };

export default function Lexique() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="lex-h">
        <div className="wrap grid grid--top">
          <div className="span-4 section-head"><h1 id="lex-h">Lexique de l&apos;hébergement</h1><p>Les mots du jeu en ligne et des serveurs, expliqués simplement.</p></div>
          <div className="span-7 start-6 faq">
            {LEXIQUE.map(([m, d]) => <div key={m} className="faq__item"><h2 className="t-card">{m}</h2><p>{d}</p></div>)}
          </div>
        </div>
      </section>
    </main>
  );
}
