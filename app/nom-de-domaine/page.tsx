import { connection } from "next/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { prixEuros } from "@/lib/catalogue";
import { lireDomaines } from "@/lib/offres";
import { RechercheDomaine } from "../_client";
import { Faq, Fiche, NoteClients } from "../_ui";

export const metadata: Metadata = { title: "Nom de domaine à partir de 14,99 € par an" };

async function Tarifs() {
  await connection(); // the database is read at request time, never during the build
  let ext: [string, number, number][];
  try {
    ext = await lireDomaines();
  } catch (e) {
    console.error("Tarifs domaines indisponibles :", e);
    return <p>Les tarifs sont momentanément indisponibles : la base de données ne répond pas.</p>;
  }
  return (
    <div className="tableau-defile"><table className="tableau">
      <thead><tr><th>Extension</th><th>Première année</th><th>Renouvellement</th></tr></thead>
      <tbody>{ext.map(([e, a, r]) => <tr key={e}><th>{e}</th><td>{prixEuros(a)}</td><td>{prixEuros(r)} par an</td></tr>)}</tbody>
    </table></div>
  );
}

export default function PageDomaine() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="dom-h">
        <div className="wrap grid grid--top">
          <div className="span-6 section-head">
            <p className="hero-notice">19 extensions, une adresse e-mail incluse</p>
            <h1 id="dom-h">Nom de domaine à partir de 14,99 € par an</h1>
            <p>Réservez le nom de votre serveur ou de votre communauté, et reliez-le à votre serveur de jeu ou à votre VPS depuis la zone DNS.</p>
            <NoteClients />
          </div>
          <div className="span-5 start-8 stack-5"><div className="illu"><img src="/images/illu/domaine.jpg" alt="Un globe ambré traversé de liaisons lumineuses" width={1200} height={800} fetchPriority="high" /></div><RechercheDomaine /><p className="t-small muted">Démonstration : aucun registre n&apos;est interrogé.</p></div>
        </div>
      </section>

      <section className="section" aria-labelledby="tarifs-h">
        <div className="wrap stack-6">
          <div className="section-head"><h2 id="tarifs-h">Tarifs des extensions</h2><p>Le prix de la première année, puis celui du renouvellement.</p></div>
          <Suspense fallback={<p className="t-small muted" role="status">Chargement des tarifs…</p>}><Tarifs /></Suspense>
        </div>
      </section>

      <section className="section" aria-labelledby="dns-h">
        <div className="wrap grid grid--top">
          <div className="span-5 section-head"><h2 id="dns-h">Zone DNS et sécurité incluses</h2><p>Tout se règle depuis l&apos;espace client, sans frais supplémentaires.</p></div>
          <div className="span-6 start-7"><Fiche lignes={[
            ["Enregistrements", "A, AAAA, CNAME, MX, TXT, NS et SRV"], ["Serveur de jeu", "Enregistrement SRV pour Minecraft"], ["Transfert", "Code EPP, en 4 étapes"],
            ["WHOIS", "Coordonnées masquées"], ["Verrouillage", "Contre les transferts non voulus"], ["Renouvellement", "Automatique, désactivable"],
          ]} /></div>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-h">
        <div className="wrap grid grid--top">
          <div className="span-4 section-head"><h2 id="faq-h">Questions sur les noms de domaine</h2></div>
          <div className="span-7 start-6"><Faq questions={[
            ["Quelle extension choisir ?", ".fr pour un public français, .com pour un public international, .gg ou .io sont prisés par les communautés de jeu."],
            ["Puis-je relier mon domaine à mon serveur Minecraft ?", "Oui : un enregistrement SRV permet aux joueurs de se connecter avec le nom, sans le port."],
            ["Comment transférer un domaine existant ?", "Demandez le code EPP chez votre registraire actuel, saisissez-le à la commande, puis validez l'e-mail de confirmation."],
          ]} /></div>
        </div>
      </section>
    </main>
  );
}
