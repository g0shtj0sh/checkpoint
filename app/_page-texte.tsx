// A plain text page: a heading, a line, then its sections (legal pages)
export function PageTexte({ titre, intro, sections }: { titre: string; intro: string; sections: [string, string[]][] }) {
  return (
    <main id="top">
      <section className="section" aria-labelledby="page-h">
        <div className="wrap grid grid--top">
          <div className="span-4 section-head"><h1 id="page-h">{titre}</h1><p>{intro}</p></div>
          <div className="span-7 start-6 stack-6">
            {sections.map(([h, ps]) => (
              <div key={h} className="stack-4"><h2 className="t-card">{h}</h2>{ps.map((p) => <p key={p}>{p}</p>)}</div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
