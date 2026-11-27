import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Statut des services" };

// The real state of the JCorp infrastructure: the site's own database, then every target Prometheus
// scrapes (JCORP-SRV01, JCORP-DC01, the Debian workstation). Prometheus has no login: read-only queries.
const PROMETHEUS = process.env.PROMETHEUS_URL ?? "http://10.2.101.153:9090";
const NOMS: Record<string, string> = {
  "localhost:9090": "Prometheus (supervision)", "localhost:9100": "JCORP-SRV01 (supervision et GLPI)",
  "JCORP-DC01": "JCORP-DC01 (annuaire, DNS, DHCP)", "User2-JCorp": "Poste Debian (antivirus)",
};

type Cible = { nom: string; ok: boolean; detail: string };

async function Etat() {
  await connection();
  const cibles: Cible[] = [{ nom: "Site Checkpoint", ok: true, detail: "répond" }];
  try {
    const pool = await db();
    await pool.query("SELECT 1");
    cibles.push({ nom: "Base de données du site", ok: true, detail: "répond" });
  } catch {
    cibles.push({ nom: "Base de données du site", ok: false, detail: "injoignable" });
  }
  try {
    const r = await fetch(`${PROMETHEUS}/api/v1/query?query=up`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    const j = (await r.json()) as { data: { result: { metric: { instance: string; job: string }; value: [number, string] }[] } };
    for (const s of j.data.result) {
      const ok = s.value[1] === "1";
      cibles.push({ nom: NOMS[s.metric.instance] ?? s.metric.instance, ok, detail: ok ? "en ligne" : "hors ligne" });
    }
  } catch {
    cibles.push({ nom: "Supervision Prometheus", ok: false, detail: "injoignable depuis le site" });
  }
  const panne = cibles.filter((c) => !c.ok).length;
  return (
    <div className="stack-6">
      <p className="t-lead">{panne ? `${panne} service${panne > 1 ? "s" : ""} hors ligne.` : "Tous les services répondent."}</p>
      <ul className="rows">
        {cibles.map((c) => (
          <li key={c.nom}><span className="rows__name">{c.nom}</span><span className={`rows__value ${c.ok ? "statut-ok" : "statut-ko"}`}>● {c.detail}</span></li>
        ))}
      </ul>
      <p className="t-small muted">Relevé le {new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" })}, à partir de Prometheus. Un poste éteint volontairement apparaît hors ligne.</p>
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
