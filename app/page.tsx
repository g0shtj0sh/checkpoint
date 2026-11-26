import { connection } from "next/server";
import { Suspense } from "react";
import { VPS, prixEuros, type Jeu } from "@/lib/catalogue";
import { listerJeux } from "@/lib/offres";
import { AvisClients, CarteJeu, Fiche, Fleche, FenetreConsole, NoteClients, PanelDemo } from "./_ui";

async function GrilleJeux() {
  await connection(); // the database is read at request time, never during the build
  let jeux: Jeu[];
  try {
    jeux = (await listerJeux()).filter((j) => !j.bientot).slice(0, 12);
  } catch (e) {
    console.error("Jeux indisponibles :", e);
    return <p>La liste des jeux est momentanément indisponible : la base de données ne répond pas.</p>;
  }
  return <div className="grid">{jeux.map((j) => <CarteJeu key={j.slug} jeu={j} />)}</div>;
}

const ATOUTS: [string, string][] = [
  ["Des processeurs à 5,7 GHz", "AMD Ryzen 9 7950X3D, mémoire DDR5 ECC dédiée et disques NVMe sur chaque serveur de jeu."],
  ["Anti-DDoS inclus", "Le trafic d'attaque est filtré en permanence, avant d'atteindre votre serveur, sans option à payer."],
  ["Un panel pensé pour les joueurs", "Console, fichiers, mods et sauvegardes depuis le navigateur, sans ligne de commande."],
  ["Support 7 jours sur 7", "Une équipe francophone sur Discord pour installer un mod ou démêler une configuration."],
  ["À partir de 2,99 € par mois", "Des offres au mois, sans engagement, avec jusqu'à 22 % de remise sur un an."],
  ["Livraison en 60 secondes", "Le serveur démarre dans la minute qui suit la demande, le jeu déjà installé."],
];

export default function Accueil() {
  return (
    <main id="top">
      <section className="hero hero--split" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text grid hero-split">
            <div className="hero-copy span-5">
              <p className="hero-notice">17 jeux, livrés en moins d&apos;une minute</p>
              <h1 id="hero-h">Hébergeur de serveurs de jeux et de VPS</h1>
              <p className="t-lead">Minecraft, FiveM, Rust, Palworld ou ARK sur Ryzen 9 à 5,7 GHz, avec l&apos;anti-DDoS et le panel inclus, à partir de 2,99 € par mois.</p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/serveur-de-jeux">Voir les 17 jeux<Fleche /></a>
                <a className="btn btn--secondary" href="/vps">Comparer les VPS</a>
              </div>
              <NoteClients />
            </div>
            <div className="hero-visual span-6 start-7" id="hero-visual"><FenetreConsole titre="minecraft" /></div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="pourquoi-h">
        <div className="wrap stack-6">
          <div className="section-head"><h2 id="pourquoi-h">Pourquoi héberger son serveur chez Checkpoint</h2></div>
          <div className="grid">
            {ATOUTS.map(([t, p]) => <article key={t} className="card span-4"><h3>{t}</h3><p>{p}</p></article>)}
          </div>
        </div>
      </section>

      <section className="section" aria-label="Le panel"><div className="wrap"><PanelDemo /></div></section>

      <section className="section" aria-labelledby="ddos-h">
        <div className="wrap grid grid--top">
          <div className="span-5 section-head">
            <h2 id="ddos-h">Une protection anti-DDoS sur deux couches</h2>
            <p>Un filtrage XDP et eBPF au plus près de la carte réseau, puis un pare-feu nftables réglé pour chaque jeu.</p>
          </div>
          <div className="span-6 start-7"><Fiche lignes={[
            ["Mitigation", "Permanente, sans délai de déclenchement"],
            ["Pare-feu", "Configurable depuis le panel"],
            ["Modèles", "Règles prêtes pour chaque jeu"],
            ["Supervision", "Trafic suivi en temps réel par Prometheus"],
          ]} /></div>
        </div>
      </section>

      <section className="section" aria-labelledby="jeux-h">
        <div className="wrap stack-6">
          <div className="section-head--row"><h2 id="jeux-h">Les jeux les plus hébergés</h2><a className="link" href="/serveur-de-jeux">Voir tous les jeux</a></div>
          <Suspense fallback={<p className="t-small muted" role="status">Chargement des jeux…</p>}><GrilleJeux /></Suspense>
        </div>
      </section>

      <section className="section" aria-labelledby="vps-h">
        <div className="wrap stack-6">
          <div className="section-head"><h2 id="vps-h">Trois VPS à partir de 5,99 € par mois</h2><p>Linux, Windows ou Pterodactyl, en ressources dédiées et livrés en 60 secondes.</p></div>
          <div className="grid">
            {VPS.map((g) => (
              <a key={g.slug} className="card span-4 stack-4" href={`/vps/${g.slug}`}>
                <h3>{g.nom}</h3><p>{g.titre}.</p>
                <p className="recap__prix">{prixEuros(g.intel[0].prix)} <span className="t-small muted">par mois</span></p>
                <span className="link">Voir les offres {g.nom}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-label="Avis"><div className="wrap"><Suspense fallback={null}><AvisClients titre="Ce qu'en disent nos joueurs" /></Suspense></div></section>

      <section className="section statement" id="supervision" data-moment="word-highlight" aria-label="Supervision">
        <div className="wrap">
          <p className="t-label">Supervision</p>
          <p className="mo-wh__text">
            Chaque serveur Checkpoint envoie ses mesures à Prometheus toutes les quinze secondes. S&apos;il ne répond plus
            pendant une minute, Grafana poste l&apos;alerte sur le Discord de l&apos;équipe, puis <strong>la résolution</strong> quand il revient.
          </p>
          <p><a className="link" href="/statut">Voir le statut des services en direct</a></p>
        </div>
      </section>
    </main>
  );
}
