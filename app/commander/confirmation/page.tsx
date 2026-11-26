import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Demande enregistrée" };

async function Reference({ searchParams }: { searchParams: Promise<{ ref?: string | string[] }> }) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && /^CP-[0-9A-F]{8}$/.test(ref) ? ref : null;
  return reference ? (
    <p className="t-lead">
      Référence de la demande : <strong>{reference}</strong>
    </p>
  ) : null;
}

export default function PageConfirmation({ searchParams }: PageProps<"/commander/confirmation">) {
  return (
    <main id="top">
      <section className="section" aria-labelledby="ok-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="ok-h">Demande de serveur enregistrée</h1>
            <p>La demande est dans la base de Checkpoint. Projet de démonstration : aucun serveur n&apos;est créé et rien n&apos;est facturé.</p>
            <Suspense fallback={null}>
              <Reference searchParams={searchParams} />
            </Suspense>
            <div className="btn-row">
              <a className="btn btn--secondary" href="/offres">Comparer les offres</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
