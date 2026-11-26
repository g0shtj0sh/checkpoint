import { connection } from "next/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JEUX, prixAppel, prixEuros, type Jeu } from "@/lib/catalogue";
import { listerJeux, trouverJeu } from "@/lib/offres";
import { ConfigurateurJeu } from "../../_client";
import { ALT_DECOR, AvisClients, CarteJeu, Faq, Fiche, Fleche, NoteClients, PanelDemo, Photo } from "../../_ui";

export async function generateMetadata({ params }: PageProps<"/jeux/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const j = JEUX.find((x) => x.slug === slug);
  if (!j || j.bientot) return { title: "Jeu introuvable" };
  return { title: `Serveur ${j.nom} à partir de ${prixEuros(prixAppel(j)!)} par mois`, description: `Hébergement de serveur ${j.nom} : ${j.genre}. Livraison immédiate, anti-DDoS et panel inclus.` };
}

const unite = (j: Jeu) => (j.unite === "ram" ? "de mémoire" : "joueurs");

function faq(j: Jeu): [string, string][] {
  const min = prixEuros(prixAppel(j)!);
  return [
    [`Combien coûte un serveur ${j.nom} ?`, `À partir de ${min} par mois, sans engagement. La remise monte à ${j.remises.annuel} % sur 12 mois.`],
    [`Combien ${j.unite === "ram" ? "de mémoire" : "de joueurs"} choisir ?`, j.unite === "ram" ? "4 Go suffisent pour une dizaine d'amis en vanilla ; un modpack lourd demande 8 à 12 Go." : `Prenez le nombre de joueurs connectés en même temps, pas le nombre de membres : ${j.paliers[0].libelle} suffisent souvent pour débuter.`],
    ["Puis-je changer d'offre plus tard ?", "Oui, à tout moment depuis le panel. La différence est calculée au prorata des jours restants."],
    ["En combien de temps le serveur est-il prêt ?", "Il démarre dans la minute qui suit la demande, avec le jeu déjà installé."],
    ["Mon serveur est-il protégé contre les attaques ?", "Oui : la protection anti-DDoS filtre le trafic en permanence, sans option à ajouter."],
    ["Que se passe-t-il si le serveur tombe ?", "La supervision le détecte en moins de deux minutes et prévient l'équipe ; la page Statut montre l'état des services."],
  ];
}

async function ContenuJeu({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connection(); // the database is read at request time, never during the build
  let jeu: Jeu | null;
  let autres: Jeu[] = [];
  try {
    jeu = await trouverJeu(slug);
    autres = (await listerJeux()).filter((j) => j.slug !== slug && !j.bientot).slice(0, 4);
  } catch (e) {
    console.error("Page jeu indisponible :", e);
    return <section className="section"><div className="wrap"><h1>Page momentanément indisponible</h1><p>La base de données ne répond pas. Réessayez dans quelques minutes.</p></div></section>;
  }
  if (!jeu || jeu.bientot) notFound();
  const min = prixEuros(prixAppel(jeu)!);
  const max = prixEuros(Math.max(...jeu.paliers.map((p) => p.prix)));

  return (
    <>
      <section className="hero hero--split" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text grid hero-split">
            <div className="hero-copy span-5">
              <p className="hero-notice">Serveur {jeu.nom} · livré en moins d&apos;une minute</p>
              <h1 id="hero-h">Serveur {jeu.nom} à partir de {min} par mois</h1>
              <p className="t-lead">Hébergement {jeu.nom} sur Ryzen 9 7950X3D et NVMe, protection anti-DDoS et panel inclus. {jeu.atout}</p>
              <div className="btn-row">
                <a className="btn btn--primary" href="#configurer">Configurer mon serveur<Fleche /></a>
                <a className="btn btn--secondary" href="#paliers">Comparer les offres</a>
              </div>
              <NoteClients />
            </div>
            <div className="hero-visual frame frame--photo span-6 start-7">
              <Photo id={jeu.photo} alt={ALT_DECOR[jeu.photo] ?? jeu.nom} prioritaire sujet={jeu.nom} />
              <div className="ly-float">
                <div className="ly-float__row"><span className="ly-live">En ligne</span><span>{jeu.paliers[0].libelle}</span></div>
                <div className="ly-float__title">Serveur {jeu.nom} prêt en 60 secondes</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="bref-h">
        <div className="wrap grid grid--top">
          <div className="span-5 section-head">
            <h2 id="bref-h">{jeu.nom} en bref</h2>
            <p>Un serveur {jeu.nom} ({jeu.genre}) de {min} à {max} par mois, sur des processeurs à 5,7 GHz et de la mémoire DDR5 dédiée.</p>
          </div>
          <div className="span-6 start-7">
            <Fiche lignes={[
              ["Prix d'entrée", `${min} par mois`],
              ["Offres", `${jeu.paliers.length} paliers, de ${jeu.paliers[0].libelle} à ${jeu.paliers.at(-1)!.libelle}`],
              ["Processeur", "AMD Ryzen 9 7950X3D, 5,7 GHz"],
              ["Mémoire et stockage", "DDR5 ECC dédiée, NVMe de 40 à 150 Go"],
              ["Protection", "Anti-DDoS permanent inclus"],
              ["Emplacement", "Paris ou États-Unis (Est)"],
            ]} />
          </div>
        </div>
      </section>

      <section className="section" id="configurer" aria-labelledby="conf-h">
        <div className="wrap stack-6">
          <div className="section-head"><h2 id="conf-h">Configurer mon serveur {jeu.nom}</h2><p>Le prix se met à jour à chaque choix ; la remise s&apos;applique sur 3, 6 ou 12 mois.</p></div>
          <ConfigurateurJeu jeu={jeu} />
        </div>
      </section>

      <section className="section" id="paliers" aria-labelledby="paliers-h">
        <div className="wrap grid grid--top">
          <div className="span-5 section-head">
            <h2 id="paliers-h">{jeu.unite === "ram" ? "Combien de mémoire" : "Combien de joueurs"} pour votre serveur</h2>
            <p>{jeu.unite === "ram" ? "4 Go pour un petit groupe en vanilla, 8 à 12 Go pour un modpack, 16 Go et plus pour un réseau." : `Comptez les joueurs connectés en même temps ; vous changez de palier au prorata, à tout moment.`}</p>
          </div>
          <div className="span-6 start-7">
            <ul className="rows">
              {jeu.paliers.map((p) => (
                <li key={p.valeur}><span className="rows__name">{p.libelle} {unite(jeu) === "joueurs" ? "" : "de mémoire"}</span><span className="rows__value">{prixEuros(p.prix)} par mois</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="avis-h"><div className="wrap"><Suspense fallback={null}><AvisClients jeu={jeu.slug} titre={`Avis sur nos serveurs ${jeu.nom}`} /></Suspense></div></section>

      <section className="section" aria-labelledby="crit-h">
        <div className="wrap stack-6">
          <div className="section-head"><h2 id="crit-h">Les critères pour choisir un hébergeur {jeu.nom}</h2><p>Ce qu&apos;il faut vérifier chez n&apos;importe quel hébergeur, et notre réponse.</p></div>
          <div className="tableau-defile">
            <table className="tableau">
              <thead><tr><th>Critère</th><th>Ce qu&apos;il faut vérifier</th><th>Chez Checkpoint</th></tr></thead>
              <tbody>
                <tr><th>Processeur</th><td>La fréquence par cœur, décisive pour les jeux</td><td>Ryzen 9 7950X3D à 5,7 GHz</td></tr>
                <tr><th>Mémoire</th><td>Dédiée ou partagée avec d&apos;autres clients</td><td>DDR5 ECC dédiée</td></tr>
                <tr><th>Disque</th><td>SSD NVMe plutôt que SATA</td><td>NVMe, 40 Go inclus</td></tr>
                <tr><th>Mods</th><td>Installation guidée ou manuelle</td><td>En un clic depuis le panel</td></tr>
                <tr><th>Anti-DDoS</th><td>Inclus ou en option payante</td><td>Inclus, permanent</td></tr>
                <tr><th>Sauvegardes</th><td>Automatiques et restaurables</td><td>Option quotidienne à 2,49 €</td></tr>
                <tr><th>Support</th><td>Langue et délai de réponse</td><td>En français sur Discord, 7 jours sur 7</td></tr>
                <tr><th>Prix d&apos;entrée</th><td>Le prix réel une fois les options ajoutées</td><td>{min} par mois</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section" aria-label="Le panel"><div className="wrap"><PanelDemo /></div></section>

      <section className="section" aria-labelledby="types-h">
        <div className="wrap grid grid--top">
          <div className="span-5 section-head"><h2 id="types-h">Les serveurs {jeu.nom} que vous pouvez héberger</h2><p>{jeu.atout}</p></div>
          <ul className="puces span-6 start-7">{jeu.types.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-h">
        <div className="wrap grid grid--top">
          <div className="span-4 section-head"><h2 id="faq-h">Questions sur l&apos;hébergement {jeu.nom}</h2></div>
          <div className="span-7 start-6"><Faq questions={faq(jeu)} /></div>
        </div>
      </section>

      <section className="section" aria-labelledby="autres-h">
        <div className="wrap stack-6">
          <div className="section-head--row"><h2 id="autres-h">Autres jeux populaires</h2><a className="link" href="/serveur-de-jeux">Voir les {JEUX.filter((j) => !j.bientot).length} jeux</a></div>
          <div className="grid">{autres.map((j) => <CarteJeu key={j.slug} jeu={j} />)}</div>
        </div>
      </section>
    </>
  );
}

export default function PageJeu({ params }: PageProps<"/jeux/[slug]">) {
  return (
    <main id="top">
      <Suspense fallback={<section className="section"><div className="wrap"><p className="t-small muted" role="status">Chargement…</p></div></section>}>
        <ContenuJeu params={params} />
      </Suspense>
    </main>
  );
}
