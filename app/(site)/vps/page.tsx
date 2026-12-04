import { connection } from "next/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PRIX_MIN_VPS, parMois, prixEuros, type GammeVps } from "@/lib/catalogue";
import { listerVps } from "@/lib/offres";
import { NoteClients } from "@/app/_ui";

export const metadata: Metadata = { title: `VPS Linux et Windows à partir de ${PRIX_MIN_VPS}${"\u00a0"}par${"\u00a0"}mois` };

async function Gammes() {
  await connection(); // the database is read at request time, never during the build
  let vps: GammeVps[];
  try {
    vps = await listerVps();
  } catch (e) {
    console.error("VPS indisponibles :", e);
    return <p>Les offres VPS sont momentanément indisponibles : la base de données ne répond pas.</p>;
  }
  const min = (g: GammeVps) => prixEuros(Math.min(...g.intel.map((p) => p.prix)));
  return (
    <div className="stack-6">
      <div className="grid">
        {vps.map((g) => (
          <a key={g.slug} className="card span-6 carte-offre" href={`/vps/${g.slug}`}>
            <h2 className="t-card">{g.nom}</h2>
            <p>{g.titre}.</p>
            <ul className="puces">{g.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <p className="recap__prix">{min(g)} <span className="t-small muted nowrap">par mois</span></p>
            <span className="link">Voir les offres {g.nom}</span>
          </a>
        ))}
      </div>
      <div className="stack-4">
        <h2>Lequel choisir</h2>
        <p>Les deux VPS partagent la virtualisation KVM, les ressources dédiées, l&apos;anti‑DDoS, les IPv4 et IPv6 et la livraison en 60 secondes.</p>
        <div className="tableau-defile">
          <table className="tableau">
            <thead><tr><th>Offre</th><th>Accès</th><th>Idéal pour</th><th>À partir de</th></tr></thead>
            <tbody>{vps.map((g) => <tr key={g.slug}><th><a className="link" href={`/vps/${g.slug}`}>{g.nom}</a></th><td>{g.acces}</td><td>{g.ideal}</td><td className="nowrap">{min(g)}&nbsp;par&nbsp;mois</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function PageVps() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="vps-h">
        <div className="wrap stack-6">
          <div className="section-head">
            <p className="hero-notice">2 VPS, 4 paliers chacun, de 2 à 8 vCPU</p>
            <h1 id="vps-h">VPS Linux et Windows à partir de {PRIX_MIN_VPS}&nbsp;par&nbsp;mois</h1>
            <p>Un serveur virtuel aux ressources dédiées, livré en moins d&apos;une minute, en gamme Classique (Intel, Paris) ou Premium (AMD Ryzen 9).</p>
            <NoteClients />
          </div>
          <Suspense fallback={<p className="t-small muted" role="status">Chargement des offres…</p>}>
            <Gammes />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
