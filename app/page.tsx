import { Suspense } from "react";
import { connection } from "next/server";
import { listerOffres } from "@/lib/offres";
import { Attente, BaseIndisponible, CartesOffres, Fleche, ListeOffres } from "./_composants";

async function Offres({ categorie, tete }: { categorie: "jeu" | "vps"; tete?: React.ReactNode }) {
  await connection(); // read on every request, never during the build
  let offres;
  try {
    offres = (await listerOffres()).filter((o) => o.categorie === categorie);
  } catch (e) {
    console.error("Offres indisponibles :", e);
    return <BaseIndisponible />;
  }
  return categorie === "jeu" ? <CartesOffres offres={offres} tete={tete} /> : <ListeOffres offres={offres} />;
}

const COCHE = (
  <svg className="ui-term__tick" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.4 2.8 2.8 6.2-6.4" /></svg>
);

export default function Accueil() {
  return (
    <main id="top">
      <section className="hero hero--split" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text grid hero-split">
            <div className="hero-copy span-5">
              <p className="hero-notice">Huit offres, de 4,99 € à 24,99 € par mois</p>
              <h1 id="hero-h">Serveurs de jeux et VPS pour vos communautés</h1>
              <p className="t-lead">
                Minecraft, Rust, Valheim, Palworld ou ARK sur 2 à 6 vCPU et stockage NVMe. Chaque serveur est suivi par
                Prometheus et Grafana, avec une alerte sur Discord s&apos;il tombe.
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/commander">Demander un serveur<Fleche /></a>
                <a className="btn btn--secondary" href="/offres">Comparer les offres</a>
              </div>
              <dl className="hero-facts">
                <div><dt>Jeux hébergés</dt><dd>5</dd></div>
                <div><dt>Joueurs par serveur</dt><dd>jusqu&apos;à 100</dd></div>
                <div><dt>Mémoire</dt><dd>4 à 16 Go</dd></div>
              </dl>
            </div>
            <div className="hero-visual frame span-6 start-7" id="hero-visual" data-visual data-fx="fluted-glass" data-fx-seed="7">
              <div className="stage"><div className="at-rise fit" style={{ ["--ax" as string]: "40px", ["--ay" as string]: "40px" }} data-ui-loop>
                <div className="ui ui-panel ui-term" data-ui="terminal-run">
                  <div className="ui-term__head">
                    <span className="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                    <span className="ui-term__title">minecraft-pro</span>
                    <span className="ui-meta">console</span>
                    <span className="ui-spacer"></span>
                  </div>
                  <div className="ui-term__screen" data-term-screen>
                    <div className="ui-term__track" data-term-track>
                      <div className="ui-term__ln ui-term__cmd"><span className="ui-term__cwd">~/<span className="ui-term__up">srv/</span>mc</span><span className="ui-term__sig">$</span><span className="ui-term__typed" data-term-cmd>demarrer</span></div>
                      <div className="ui-term__ln ui-term__meter" data-term-out data-term-meter><span className="ui-term__bar" style={{ ["--p" as string]: 1 }}><i></i></span><span className="ui-term__count" data-term-count>4 sur 4 étapes</span></div>
                      <div className="ui-term__ln ui-term__log" data-term-out data-term-step>{COCHE}<span className="ui-term__path">monde survie chargé</span><span className="ui-term__n">8 Go</span><span className="ui-term__t">1,21 s</span></div>
                      <div className="ui-term__ln ui-term__log" data-term-out data-term-step>{COCHE}<span className="ui-term__path">14 plugins activés</span><span className="ui-term__n">paper</span><span className="ui-term__t">868 ms</span></div>
                      <div className="ui-term__ln ui-term__log" data-term-out data-term-step>{COCHE}<span className="ui-term__path">port 25565 ouvert</span><span className="ui-term__n">tcp</span><span className="ui-term__t">41 ms</span></div>
                      <div className="ui-term__ln ui-term__log" data-term-out data-term-step>{COCHE}<span className="ui-term__path">supervision branchée</span><span className="ui-term__n">grafana</span><span className="ui-term__t">377 ms</span></div>
                      <div className="ui-term__ln ui-term__gap" data-term-out aria-hidden="true"></div>
                      <div className="ui-term__ln ui-term__sum" data-term-out><span className="ui-term__key">Joueurs</span><span className="ui-term__val">0 sur 50</span></div>
                      <div className="ui-term__ln ui-term__sum" data-term-out><span className="ui-term__key">Mémoire</span><span className="ui-term__val">3,1 Go</span><span className="ui-term__dim">sur 8 Go</span></div>
                      <div className="ui-term__ln ui-term__done" data-term-out data-term-done><span className="ui-term__ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 8.3 2.4 2.4 4.6-5" /></svg></span><b>En ligne</b><span className="ui-term__dim">en 3,84 s</span></div>
                      <div className="ui-term__ln ui-term__cmd" data-term-next><span className="ui-term__cwd">~/<span className="ui-term__up">srv/</span>mc</span><span className="ui-term__sig">$</span><span className="ui-term__typed"></span><i className="ui-term__caret" aria-hidden="true"></i></div>
                    </div>
                  </div>
                </div>
              </div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section g2" id="jeux" aria-labelledby="jeux-h">
        <div className="wrap">
          <Suspense fallback={<Attente />}>
            <Offres
              categorie="jeu"
              tete={
                <div className="section-head">
                  <h2 id="jeux-h">Serveurs de jeux de 4,99&nbsp;€ à 18,99&nbsp;€ par mois</h2>
                  <p>Six offres pour cinq jeux, du groupe de dix amis au serveur Rust de cent joueurs.</p>
                </div>
              }
            />
          </Suspense>
        </div>
      </section>

      <section className="section statement" id="supervision" data-moment="word-highlight" aria-label="Supervision">
        <div className="wrap">
          <p className="t-label">Supervision</p>
          <p className="mo-wh__text">
            Chaque serveur Checkpoint envoie ses mesures à Prometheus toutes les quinze secondes. S&apos;il ne répond plus
            pendant une minute, Grafana poste l&apos;alerte sur le Discord de l&apos;équipe, puis <strong>la résolution</strong> quand
            il revient.
          </p>
          <dl className="hero-facts">
            <div><dt>Entre deux mesures</dt><dd>15 secondes</dd></div>
            <div><dt>Avant l&apos;alerte</dt><dd>1 minute</dd></div>
            <div><dt>Canal d&apos;alerte</dt><dd>Discord</dd></div>
          </dl>
        </div>
      </section>

      <section className="section" id="vps" aria-labelledby="vps-h" style={{ ["--hm" as string]: 2 }}>
        <div className="wrap">
          <div className="grid grid--top fill">
            <div className="span-6 stack-4">
              <div className="section-head">
                <h2 id="vps-h">VPS Linux pour un bot ou un site</h2>
                <p>Un serveur à vous, avec un accès root, pour un bot Discord, un site ou un service maison.</p>
              </div>
              <Suspense fallback={<Attente />}>
                <Offres categorie="vps" />
              </Suspense>
            </div>
            <div className="frame frame--photo frame--fill span-6 start-7">
              <img
                className="frame__img"
                src="/images/photo-f44808038-1600.jpg"
                srcSet="/images/photo-f44808038-500.jpg 500w, /images/photo-f44808038-960.jpg 960w, /images/photo-f44808038-1600.jpg 1600w"
                sizes="(max-width: 1023px) 100vw, 50vw"
                width={1600}
                height={1067}
                alt="Deux rangées de baies de serveurs dans une salle machine au plancher technique"
                loading="lazy"
                decoding="async"
                data-source="stand-in"
                data-subject="server racks"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
