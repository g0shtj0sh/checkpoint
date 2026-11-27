import { connection } from "next/server";
import { Fragment, Suspense } from "react";
import { VPS, prixEuros, type Jeu } from "@/lib/catalogue";
import { listerJeux } from "@/lib/offres";
import { AvisClients, CarteJeu, Fiche, Fleche, HeroCollage, Icone, Logo, NoteClients, PanelDemo } from "./_ui";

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

// The hero headline, word by word: each word rises from under its own line, one after another
function Mots({ texte, depart }: { texte: string; depart: number }) {
  return (
    <>
      {texte.split(" ").map((m, i) => (
        <Fragment key={i}><span className="mot" aria-hidden="true"><span style={{ ["--s" as string]: depart + i }}>{m}</span></span>{" "}</Fragment>
      ))}
    </>
  );
}

const ATOUTS: [string, string, string][] = [
  ["cpu", "Des processeurs à 5,7 GHz", "AMD Ryzen 9 7950X3D, mémoire DDR5 ECC dédiée et disques NVMe sur chaque serveur de jeu."],
  ["bouclier", "Anti-DDoS inclus", "Le trafic d'attaque est filtré en permanence, avant d'atteindre votre serveur, sans option à payer."],
  ["panel", "Un panel pensé pour les joueurs", "Console, fichiers, mods et sauvegardes depuis le navigateur, sans ligne de commande."],
  ["support", "Support 7 jours sur 7", "Une équipe francophone sur Discord pour installer un mod ou démêler une configuration."],
  ["prix", "À partir de 2,99 € par mois", "Des offres au mois, sans engagement, avec jusqu'à 22 % de remise sur un an."],
  ["eclair", "Livraison en 60 secondes", "Le serveur démarre dans la minute qui suit la demande, le jeu déjà installé."],
];

export default function Accueil() {
  return (
    <main id="top">
      <section className="hero hero-nexus" aria-labelledby="hero-h">
        <div className="hn-fond" aria-hidden="true">
          <div className="hn-grille" />
          <div className="hn-blob hn-blob--1" /><div className="hn-blob hn-blob--2" /><div className="hn-blob hn-blob--3" />
          <HeroCollage />
          <div className="hn-voile" />
        </div>
        <div className="wrap">
          <div className="hn-texte">
            <p className="hn-badge hn-seq" style={{ ["--s" as string]: 0 }}><span className="hn-point" />17 jeux en ligne<span className="hn-sep" />4,6/5 sur 412 avis</p>
            <h1 id="hero-h" aria-label="Serveurs de jeux et VPS livrés en 60 secondes"><Mots texte="Serveurs de jeux et VPS" depart={2} /><em><Mots texte="livrés en 60 secondes" depart={7} /></em></h1>
            <p className="t-lead hn-seq" style={{ ["--s" as string]: 12 }}>Minecraft, FiveM, Rust, Palworld ou ARK sur Ryzen 9 à 5,7 GHz, anti-DDoS et panel inclus, à partir de 2,99 € par mois.</p>
            <div className="btn-row hn-seq" style={{ ["--s" as string]: 14 }}>
              <a className="btn btn--primary" href="/serveur-de-jeux">Voir les 17 jeux<Fleche /></a>
              <a className="btn btn--secondary" href="/vps">Découvrir les VPS</a>
            </div>
            <div className="hn-seq" style={{ ["--s" as string]: 16 }}><NoteClients /></div>
          </div>
        </div>
      </section>

      <div className="defile" aria-hidden="true">
        <div className="defile__piste">
          {[0, 1].map((k) => (
            <div key={k} className="defile__lot">
              {["minecraft", "fivem", "rust", "palworld", "valheim", "ark-survival-ascended", "7-days-to-die", "garrys-mod", "dayz", "terraria", "satisfactory", "redm"].map((s) => (
                <img key={s} src={`/images/jeux/${s}-480.jpg`} alt="" width={180} height={120} loading="lazy" />
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="section" aria-labelledby="pourquoi-h">
        <div className="wrap stack-6">
          <div className="section-head"><h2 id="pourquoi-h">Pourquoi héberger son serveur chez Checkpoint</h2></div>
          <div className="grid">
            {ATOUTS.map(([ic, t, p]) => <article key={t} className="card span-4 atout"><Icone nom={ic} /><h3>{t}</h3><p>{p}</p></article>)}
          </div>
        </div>
      </section>

      <section className="section" aria-label="Checkpoint en chiffres">
        <div className="wrap">
          <div className="chiffres">
            <div><b>17</b><span>jeux prêts à installer</span></div>
            <div><b>60 s</b><span>pour livrer un serveur</span></div>
            <div><b>5,7 GHz</b><span>par cœur, Ryzen 9 7950X3D</span></div>
            <div><b>7 j/7</b><span>support en français</span></div>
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
          <div className="span-6 start-7 stack-6">
            <div className="illu"><img src="/images/illu/anti-ddos.jpg" alt="Un bouclier ambré dévie des flux de données devant une baie de serveurs" width={1200} height={800} loading="lazy" /></div>
            <Fiche lignes={[
              ["Mitigation", "Permanente, sans délai de déclenchement"],
              ["Pare-feu", "Configurable depuis le panel"],
              ["Modèles", "Règles prêtes pour chaque jeu"],
            ]} />
          </div>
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
              <a key={g.slug} className="card span-4 stack-4 atout" href={`/vps/${g.slug}`}>
                <span className="pastilles" style={{ gap: 8 }}>{(g.slug === "windows" ? [["windows", "Windows"]] : g.slug === "pterodactyl" ? [["pterodactyl", "Pterodactyl"], ["debian", "Debian"]] : [["debian", "Debian"], ["ubuntu", "Ubuntu"], ["linux-tux", "Linux"]]).map(([f, n]) => <Logo key={f} fichier={f} nom={n} />)}</span>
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
          <ul className="pastilles"><li><Logo fichier="prometheus" nom="Prometheus" />Prometheus</li><li><Logo fichier="grafana" nom="Grafana" />Grafana</li><li><Logo fichier="discord-icon" nom="Discord" />Discord</li></ul>
          <p><a className="link" href="/statut">Voir le statut des services en direct</a></p>
        </div>
      </section>
    </main>
  );
}
