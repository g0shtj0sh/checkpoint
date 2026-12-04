import { connection } from "next/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PRIX_MIN_BOT } from "@/lib/catalogue";
import { lireBot, type Bot } from "@/lib/offres";
import { FormulesBot } from "@/app/_client";
import { AvisClients, Faq, Fleche, FenetreConsole, Logo, NoteClients } from "@/app/_ui";

export const metadata: Metadata = { title: `Hébergement de bot Discord à partir de ${PRIX_MIN_BOT}${"\u00a0"}par${"\u00a0"}mois` };

async function Formules() {
  await connection(); // the database is read at request time, never during the build
  let bot: Bot;
  try {
    bot = await lireBot();
  } catch (e) {
    console.error("Formules bot indisponibles :", e);
    return <p>Les formules sont momentanément indisponibles : la base de données ne répond pas.</p>;
  }
  return <FormulesBot formules={bot.formules} remises={bot.remises} />;
}

export default function PageBot() {
  return (
    <main id="top">
      <section className="hero hero--split" data-enter aria-labelledby="hero-h">
        <div className="wrap"><div className="hero-text grid hero-split">
          <div className="hero-copy span-5">
            <p className="hero-notice" style={{ display: "flex", alignItems: "center", gap: 10 }}><Logo fichier="discord-icon" nom="Discord" />Bot Discord en ligne 24 heures sur 24</p>
            <h1 id="hero-h">Hébergement de bot Discord à partir de {PRIX_MIN_BOT}&nbsp;par&nbsp;mois</h1>
            <p className="t-lead">Votre bot NodeJS, Python, Java ou Go tourne jour et nuit sur Ryzen 9 7950X3D, avec ses bases MySQL, sans laisser votre PC allumé.</p>
            <div className="btn-row"><a className="btn btn--primary" href="#formules">Voir les formules<Fleche /></a></div>
            <NoteClients />
          </div>
          <div className="hero-visual span-6 start-7"><FenetreConsole titre="mon-bot" cmd="npm start" ram="10 Go" joueurs="312 serveurs" effet={false} /></div>
        </div></div>
      </section>

      <section className="section" id="formules" aria-labelledby="f-h">
        <div className="wrap stack-6">
          <div className="section-head"><h2 id="f-h">Quatre formules de bot Discord</h2><p>Toutes incluent l&apos;anti‑DDoS, les tâches planifiées et des bases MySQL.</p></div>
          <Suspense fallback={<p className="t-small muted" role="status">Chargement des formules…</p>}><Formules /></Suspense>
        </div>
      </section>

      <section className="section" aria-labelledby="lang-h">
        <div className="wrap grid grid--top">
          <div className="span-5 section-head"><h2 id="lang-h">Langages et librairies compatibles</h2><p>Le bon environnement est installé selon le langage choisi à la commande.</p></div>
          <ul className="span-6 start-7 zones">{[["nodejs-icon", "NodeJS", "discord.js, Eris"], ["python", "Python", "discord.py, nextcord"], ["java", "Java", "JDA, Javacord"], ["go", "Go", "DiscordGo"], ["mysql", "MySQL", "Bases incluses dans chaque formule"]].map(([f, n, l]) => <li key={n}><Logo fichier={f} nom={n} /><div><h3>{n}</h3><p>{l}</p></div></li>)}</ul>
        </div>
      </section>

      <section className="section" aria-labelledby="etapes-h">
        <div className="wrap grid grid--top">
          <div className="span-5 section-head"><h2 id="etapes-h">Déployer son bot en 4&nbsp;étapes</h2></div>
          <ol className="rows span-6 start-7">
            <li><span className="rows__name">Choisir la formule et le langage</span></li>
            <li><span className="rows__name">Envoyer le code par le panel ou en SFTP</span></li>
            <li><span className="rows__name">Ajouter le jeton du bot dans les variables d&apos;environnement</span></li>
            <li><span className="rows__name">Démarrer : le bot redémarre seul s&apos;il s&apos;arrête</span></li>
          </ol>
        </div>
      </section>

      <section className="section" aria-label="Avis"><div className="wrap"><Suspense fallback={null}><AvisClients sujet="bot" titre="Avis de nos clients" /></Suspense></div></section>

      <section className="section" aria-labelledby="faq-h">
        <div className="wrap grid grid--top">
          <div className="span-4 section-head"><h2 id="faq-h">Questions sur l&apos;hébergement de bot</h2></div>
          <div className="span-7 start-6"><Faq questions={[
            ["Pourquoi ne pas héberger mon bot sur mon PC ?", "Le bot s'arrête dès que le PC s'éteint ou perd sa connexion ; hébergé, il reste en ligne 24 heures sur 24."],
            ["Mon jeton de bot est-il protégé ?", "Il est rangé dans les variables d'environnement du serveur, jamais dans les fichiers publics."],
            ["Puis-je héberger plusieurs bots ?", "Oui, dans la limite des ressources de la formule ; la formule Illimité n'a pas de plafond de mémoire."],
            ["Que se passe-t-il si mon bot plante ?", "Il redémarre automatiquement et le journal de l'erreur reste consultable dans la console."],
          ]} /></div>
        </div>
      </section>
    </main>
  );
}
