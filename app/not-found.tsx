export default function PageIntrouvable() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="nf-h">
        <div className="wrap">
          <div className="section-head">
            <p className="t-label">Erreur 404</p>
            <h1 id="nf-h">Page introuvable sur Checkpoint</h1>
            <p>Cette adresse ne mène à aucune page. Les offres, elles, sont toujours au même endroit.</p>
            <div className="btn-row">
              <a className="btn btn--primary" href="/offres">Comparer les offres</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
