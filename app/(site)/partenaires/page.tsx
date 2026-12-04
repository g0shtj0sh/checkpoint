import type { Metadata } from "next";
import { OUTILS } from "@/lib/contenus";

export const metadata: Metadata = { title: "Nos logiciels" };

export default function Outils() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="out-h">
        <div className="wrap stack-6">
          <div className="section-head"><h1 id="out-h">Les logiciels qui font tourner Checkpoint</h1><p>Des projets libres ou gratuits, utilisés dans l&apos;infrastructure de JCorp. Checkpoint n&apos;est partenaire d&apos;aucun d&apos;eux.</p></div>
          <ul className="rows">{OUTILS.map(([n, d, u]) => <li key={n}><a className="rows__name link" href={u}>{n}</a><p>{d}</p></li>)}</ul>
        </div>
      </section>
    </main>
  );
}
