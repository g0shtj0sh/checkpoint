import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Statut des services" };

// The real state of the JCorp infrastructure: the site's own database, then every target Prometheus
// scrapes. Prometheus has no login: read-only queries. Each line carries a name the public understands;
// the technical name (the machine or the job) stays beside it, small, for those who want it.
const PROMETHEUS = process.env.PROMETHEUS_URL ?? "http://10.2.101.153:9090";

type Groupe = "services" | "machines";
const CONNUES: Record<string, { nom: string; technique: string; groupe: Groupe }> = {
  "localhost:9090": { nom: "Supervision", technique: "Prometheus", groupe: "services" },
  "checkpoint-provisionneur": { nom: "Création des serveurs de jeu", technique: "checkpoint-provisionneur", groupe: "services" },
  "https://checkpoint.ad.jcorp/": { nom: "Accès au site Checkpoint", technique: "sonde HTTPS", groupe: "services" },
  "localhost:9100": { nom: "Supervision, inventaire et tickets", technique: "JCORP-SRV01", groupe: "machines" },
  "JCORP-DC01": { nom: "Annuaire, DNS et DHCP", technique: "JCORP-DC01", groupe: "machines" },
  "JCORP-APP01": { nom: "Hébergement du site et des jeux", technique: "JCORP-APP01", groupe: "machines" },
  "User2-JCorp": { nom: "Poste Debian de l'entreprise", technique: "User2-JCorp", groupe: "machines" },
};

type Cible = { nom: string; technique?: string; ok: boolean; groupe: Groupe };

async function Etat() {
  await connection();
  const cibles: Cible[] = [{ nom: "Site Checkpoint", ok: true, groupe: "services" }];
  try {
    const pool = await db();
    await pool.query("SELECT 1");
    cibles.push({ nom: "Base de données du site", technique: "PostgreSQL", ok: true, groupe: "services" });
  } catch {
    cibles.push({ nom: "Base de données du site", technique: "PostgreSQL", ok: false, groupe: "services" });
  }
  try {
    const r = await fetch(`${PROMETHEUS}/api/v1/query?query=up`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    const j = (await r.json()) as { data: { result: { metric: { instance: string; job: string }; value: [number, string] }[] } };
    for (const s of j.data.result) {
      const connue = CONNUES[s.metric.instance];
      cibles.push({ nom: connue?.nom ?? s.metric.instance, technique: connue?.technique, ok: s.value[1] === "1", groupe: connue?.groupe ?? "machines" });
    }
  } catch {
    cibles.push({ nom: "Supervision", technique: "Prometheus : injoignable depuis le site", ok: false, groupe: "services" });
  }
  const panne = cibles.filter((c) => !c.ok).length;
  const releve = new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const liste = (groupe: Groupe, titre: string) => {
    const lignes = cibles.filter((c) => c.groupe === groupe);
    return (
      <div className="stack-4">
        <h2 className="t-card">{titre} ({lignes.length})</h2>
        <ul className="rows">
          {lignes.map((c) => (
            <li key={c.nom + (c.technique ?? "")}>
              <span className="rows__name">{c.nom}{c.technique && <small className="statut-tech">{c.technique}</small>}</span>
              <span className={`rows__value ${c.ok ? "statut-ok" : "statut-ko"}`}>● {c.ok ? "en ligne" : "hors ligne"}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };
  return (
    <div className="stack-6">
      <p className="t-lead">{panne ? `${panne} élément${panne > 1 ? "s" : ""} hors ligne.` : "Tous les services sont en ligne."}</p>
      {liste("services", "Services du site")}
      {liste("machines", "Machines supervisées")}
      <p className="t-small muted">Relevé le {releve}, à partir de Prometheus. Un poste éteint volontairement apparaît hors ligne.</p>
    </div>
  );
}

export default function Statut() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="statut-h">
        <div className="wrap grid grid--top">
          <div className="span-5 section-head">
            <h1 id="statut-h">Statut des services Checkpoint</h1>
            <p>L&apos;état réel de l&apos;infrastructure, lu à chaque chargement de la page dans la supervision Prometheus.</p>
          </div>
          <div className="span-6 start-7">
            <Suspense fallback={<p className="t-small muted" role="status">Interrogation de la supervision…</p>}><Etat /></Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
