import { connection } from "next/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { VPS, parMois, prixEuros, type GammeVps } from "@/lib/catalogue";
import { trouverVps } from "@/lib/offres";
import { ConfigurateurVps } from "@/app/_client";
import { Ariane, AvisClients, Faq, Fiche, Fleche, NoteClients } from "@/app/_ui";

export async function generateMetadata({ params }: PageProps<"/vps/[gamme]">): Promise<Metadata> {
  const { gamme } = await params;
  const g = VPS.find((v) => v.slug === gamme);
  return g ? { title: `${g.nom} à partir de ${parMois(g.intel[0].prix)}` } : { title: "VPS introuvable" };
}

// The comparison tables; the entry price is the catalogue's (a hard-coded one would drift from the offers)
const alternatives = (g: GammeVps): { colonnes: string[]; lignes: [string, string, string, string][] } | null => {
  const prix = prixEuros(g.intel[0].prix);
  return ({
    linux: { colonnes: ["VPS Linux", "Hébergement mutualisé", "Serveur dédié"], lignes: [
      ["Ressources", "dédiées", "partagées", "toute la machine"], ["Accès root", "oui", "non", "oui"],
      ["Logiciels", "tous", "imposés", "tous"], ["Évolution", "en un clic", "limitée", "changement de machine"], ["Prix d'entrée", prix, "2\u00a0à\u00a05\u00a0€", "60\u00a0€ et plus"],
    ] },
    windows: { colonnes: ["VPS Windows", "PC personnel", "Serveur dédié"], lignes: [
      ["Allumé 24\u00a0h sur 24", "oui", "rarement", "oui"], ["Licence", "incluse", "à acheter", "à acheter"],
      ["Connexion", "1\u00a0Gbit/s et plus", "celle de la box", "1\u00a0Gbit/s et plus"], ["Anti\u2011DDoS", "inclus", "non", "selon l'hébergeur"], ["Prix d'entrée", prix, "l'électricité", "70\u00a0€ et plus"],
    ] },
  } as Record<string, { colonnes: string[]; lignes: [string, string, string, string][] }>)[g.slug] ?? null;
};

function faq(g: GammeVps): [string, string][] {
  return [
    [`Quel système est installé sur le ${g.nom} ?`, `${g.os.join(", ")}. La réinstallation se fait depuis l'espace client.`],
    ["Quelle différence entre Classique et Premium ?", "Classique tourne sur Intel Xeon Gold à Paris ; Premium sur AMD Ryzen 9 7950X3D, plus rapide par cœur, pour les jeux et la compilation."],
    ["Les ressources sont-elles partagées ?", "Non : les vCPU et la mémoire sont réservés à votre VPS par la virtualisation KVM."],
    ["Puis-je changer de palier ?", "Oui, vers le haut à tout moment, au prorata des jours restants."],
    ["Les adresses IP sont-elles fournies ?", "Une IPv4 et un bloc IPv6 dédiés sont inclus dans chaque palier."],
  ];
}

async function ContenuVps({ params }: { params: Promise<{ gamme: string }> }) {
  const { gamme } = await params;
  await connection(); // the database is read at request time, never during the build
  let g: GammeVps | null;
  try {
    g = await trouverVps(gamme);
  } catch (e) {
    console.error("VPS indisponible :", e);
    return <section className="section"><div className="wrap"><h1>Page momentanément indisponible</h1><p>La base de données ne répond pas.</p></div></section>;
  }
  if (!g) notFound();
  const alt = alternatives(g);
  return (
    <>
      <section className="hero hero--split" data-enter aria-labelledby="hero-h">
        <div className="wrap"><div className="hero-text grid hero-split">
          <div className="hero-copy span-5">
            <Ariane chemin={[["VPS", "/vps"], [g.slug === "windows" ? "Windows" : "Linux"]]} />
            <p className="hero-notice">{g.nom} · livré en moins de 60 secondes</p>
            <h1 id="hero-h">{g.nom} à partir de {parMois(g.intel[0].prix)}</h1>
            <p className="t-lead">{g.titre}. De 2 à 8 vCPU et 4 à 32 Go de mémoire dédiée, en virtualisation KVM.</p>
            <div className="btn-row"><a className="btn btn--primary" href="#offres">Configurer mon VPS<Fleche /></a><a className="btn btn--secondary" href="/vps">Comparer les 2 VPS</a></div>
            <NoteClients />
          </div>
          <div className="span-6 start-7"><div className="illu"><img src="/images/illu/datacenter.jpg" alt="Une salle de serveurs éclairée de lumière ambrée" width={1200} height={800} fetchPriority="high" /></div></div>
        </div></div>
      </section>

      <section className="section" id="offres" aria-labelledby="offres-h">
        <div className="wrap stack-6">
          <div className="section-head"><h2 id="offres-h">Choisissez votre configuration {g.nom}</h2><p>Quatre paliers, deux gammes de processeurs ; la remise atteint {g.remises.annuel} % sur 12 mois.</p></div>
          <ConfigurateurVps vps={g} />
        </div>
      </section>

      <section className="section" aria-labelledby="tech-h">
        <div className="wrap grid grid--top">
          <div className="span-5 section-head"><h2 id="tech-h">Caractéristiques techniques du {g.nom}</h2><p>{g.ideal.charAt(0).toUpperCase() + g.ideal.slice(1)}.</p></div>
          <div className="span-6 start-7"><Fiche lignes={[
            ["Virtualisation", "KVM, ressources dédiées"], ["Systèmes", g.os.join(", ")], ["Accès", g.acces],
            ["Réseau", "IPv4 et IPv6 dédiées, 400 à 1\u202f600\u00a0Mbit/s"], ["Protection", "Anti‑DDoS permanent"], ["Datacenter", "Paris (Classique), Europe (Premium)"],
          ]} /></div>
        </div>
      </section>

      <section className="section" aria-labelledby="comp-h">
        <div className="wrap stack-6">
          <div className="section-head"><h2 id="comp-h">{g.nom} ou une autre solution</h2></div>
          <div className="tableau-defile"><table className="tableau">
            <thead><tr><th></th>{alt!.colonnes.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>{alt!.lignes.map(([k, ...v]) => <tr key={k}><th>{k}</th>{v.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody>
          </table></div>
        </div>
      </section>

      <section className="section" aria-label="Avis"><div className="wrap"><Suspense fallback={null}><AvisClients sujet="vps" titre="Avis de nos clients VPS" /></Suspense></div></section>

      <section className="section" aria-labelledby="faq-h">
        <div className="wrap grid grid--top">
          <div className="span-4 section-head"><h2 id="faq-h">Questions sur le {g.nom}</h2></div>
          <div className="span-7 start-6"><Faq questions={faq(g)} /></div>
        </div>
      </section>
    </>
  );
}

export default function PageGammeVps({ params }: PageProps<"/vps/[gamme]">) {
  return (
    <main id="top">
      <Suspense fallback={<section className="section"><div className="wrap"><p className="t-small muted" role="status">Chargement…</p></div></section>}>
        <ContenuVps params={params} />
      </Suspense>
    </main>
  );
}
