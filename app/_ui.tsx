import { connection } from "next/server";
import { NOTE_GLOBALE, prixAppel, prixEuros, type Avis, type Jeu } from "@/lib/catalogue";
import { listerAvis } from "@/lib/offres";

// Stand-in photographs (Wikimedia Commons, free licences, credited on /credits), in 500 and 960 px
function srcset(id: string): string {
  const grand = id === "f44808038" ? `, /images/photo-${id}-1600.jpg 1600w` : "";
  return `/images/photo-${id}-500.jpg 500w, /images/photo-${id}-960.jpg 960w${grand}`;
}

export function Fleche() {
  return (
    <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
      <path className="m-arrow__stem" d="M1 6h8" />
      <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  );
}

export function Etoiles({ note }: { note: number }) {
  return (
    <span className="etoiles" aria-label={`${note.toLocaleString("fr-FR")} sur 5`} style={{ ["--note" as string]: note }}>
      <span aria-hidden="true">★★★★★</span>
    </span>
  );
}

// Checkpoint's own rating badge (demonstration figures, no third-party brand)
export function NoteClients() {
  return (
    <p className="note-clients">
      <Etoiles note={NOTE_GLOBALE.note} />
      <span><b>{NOTE_GLOBALE.note.toLocaleString("fr-FR")}/5</b> · {NOTE_GLOBALE.avis} avis clients</span>
    </p>
  );
}

export function Photo({ id, alt, sizes = "(max-width: 1023px) 100vw, 50vw", prioritaire = false, sujet = "setting" }: { id: string; alt: string; sizes?: string; prioritaire?: boolean; sujet?: string }) {
  return (
    <img className="frame__img" src={`/images/photo-${id}-960.jpg`} srcSet={srcset(id)} sizes={sizes} width={960} height={640} alt={alt}
      {...(prioritaire ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} decoding="async" data-source="stand-in" data-subject={sujet} />
  );
}

export function VisuelJeu({ jeu, sizes = "(max-width: 1023px) 100vw, 50vw", prioritaire = false }: { jeu: Jeu; sizes?: string; prioritaire?: boolean }) {
  const b = `/images/jeux/${jeu.slug}`;
  return (
    <img className="frame__img" src={`${b}-960.jpg`} srcSet={`${b}-480.jpg 480w, ${b}-960.jpg 960w`} sizes={sizes} width={960} height={640} alt={`Visuel officiel de ${jeu.nom}`}
      {...(prioritaire ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} decoding="async" />
  );
}

export const ALT_DECOR: Record<string, string> = {
  f71376820: "Une plaine d'herbes dorées au pied de montagnes enneigées",
  f175754824: "Des nuages du matin au-dessus d'une vallée boisée",
  f828522: "Un fjord bleu entre des montagnes boisées",
  f5255414: "Les ruines d'anciens fours industriels au pied d'une falaise",
  f143579481: "Un lac calme, un gros rocher et des pentes vertes",
  f114658034: "Une forêt tropicale dense sous un ciel couvert",
  f149816871: "Une grande ville illuminée vue d'avion, la nuit",
  f109563128: "Un désert de pierres et des ruines au loin",
  f159182147: "Des cactus saguaros dans la lumière dorée du désert",
  f22514075: "Des piles de poutres d'acier dans un entrepôt d'usine",
  f123085284: "Une ville portuaire au crépuscule, cheminées et lumières",
  f44808038: "Deux rangées de baies de serveurs dans une salle machine",
};

export function CarteJeu({ jeu }: { jeu: Jeu }) {
  const prix = prixAppel(jeu);
  const contenu = (
    <>
      <div className="panel panel--top"><VisuelJeu jeu={jeu} sizes="(max-width: 639px) 100vw, 25vw" /></div>
      <h3>{jeu.nom}</h3>
      <p className="t-small muted">{jeu.bientot ? "Bientôt disponible" : `À partir de ${prixEuros(prix!)} par mois`}</p>
    </>
  );
  return jeu.bientot ? (
    <div className="card card--open span-3 carte-jeu is-bientot">{contenu}</div>
  ) : (
    <a className="card card--open span-3 carte-jeu" href={`/jeux/${jeu.slug}`}>{contenu}</a>
  );
}

export async function AvisClients({ jeu, titre }: { jeu?: string; titre: string }) {
  await connection(); // the database is read at request time, never during the build
  let avis: Avis[] = [];
  try {
    avis = await listerAvis(jeu);
  } catch (e) {
    console.error("Avis indisponibles :", e);
  }
  if (!avis.length) return null;
  return (
    <div className="stack-6">
      <div className="section-head--row">
        <div><h2>{titre}</h2><NoteClients /></div>
      </div>
      <div className="grid avis">
        {avis.slice(0, 3).map((a) => (
          <figure key={a.auteur + a.date} className="card span-4">
            <Etoiles note={a.note} />
            <blockquote>{a.texte}</blockquote>
            <figcaption className="t-small muted">{a.auteur}, le {new Date(a.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</figcaption>
          </figure>
        ))}
      </div>
      <p className="t-small muted">Avis de démonstration : Checkpoint est une entreprise fictive créée pour un projet de BTS SIO.</p>
    </div>
  );
}

export function Faq({ questions }: { questions: [string, string][] }) {
  return (
    <div className="faq">
      {questions.map(([q, r]) => (
        <div key={q} className="faq__item"><h3>{q}</h3><p>{r}</p></div>
      ))}
    </div>
  );
}

// Key/value sheet ("L'essentiel", "En bref")
export function Fiche({ lignes }: { lignes: [string, string][] }) {
  return (
    <ul className="rows rows--spec">
      {lignes.map(([k, v]) => (
        <li key={k}><span className="rows__name">{k}</span><span className="rows__value">{v}</span></li>
      ))}
    </ul>
  );
}

const COCHE = <svg className="ui-term__tick" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.4 2.8 2.8 6.2-6.4" /></svg>;

// The panel's console, live: the kit's terminal fragment, rewritten for a game server start
export function Console({ titre = "minecraft", cmd = "demarrer", ram = "8 Go", joueurs = "0 sur 50" }: { titre?: string; cmd?: string; ram?: string; joueurs?: string }) {
  return (
    <div className="ui ui-panel ui-term" data-ui="terminal-run">
      <div className="ui-term__head">
        <span className="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span className="ui-term__title">{titre}</span>
        <span className="ui-meta">console</span>
        <span className="ui-spacer"></span>
      </div>
      <div className="ui-term__screen" data-term-screen>
        <div className="ui-term__track" data-term-track>
          <div className="ui-term__ln ui-term__cmd"><span className="ui-term__cwd">~/<span className="ui-term__up">srv/</span>{titre.slice(0, 8)}</span><span className="ui-term__sig">$</span><span className="ui-term__typed" data-term-cmd>{cmd}</span></div>
          <div className="ui-term__ln ui-term__meter" data-term-out data-term-meter><span className="ui-term__bar" style={{ ["--p" as string]: 1 }}><i></i></span><span className="ui-term__count" data-term-count>4 sur 4 étapes</span></div>
          <div className="ui-term__ln ui-term__log" data-term-out data-term-step>{COCHE}<span className="ui-term__path">monde chargé</span><span className="ui-term__n">{ram}</span><span className="ui-term__t">1,21 s</span></div>
          <div className="ui-term__ln ui-term__log" data-term-out data-term-step>{COCHE}<span className="ui-term__path">mods activés</span><span className="ui-term__n">14</span><span className="ui-term__t">868 ms</span></div>
          <div className="ui-term__ln ui-term__log" data-term-out data-term-step>{COCHE}<span className="ui-term__path">port ouvert</span><span className="ui-term__n">tcp</span><span className="ui-term__t">41 ms</span></div>
          <div className="ui-term__ln ui-term__log" data-term-out data-term-step>{COCHE}<span className="ui-term__path">supervision branchée</span><span className="ui-term__n">grafana</span><span className="ui-term__t">377 ms</span></div>
          <div className="ui-term__ln ui-term__gap" data-term-out aria-hidden="true"></div>
          <div className="ui-term__ln ui-term__sum" data-term-out><span className="ui-term__key">Joueurs</span><span className="ui-term__val">{joueurs}</span></div>
          <div className="ui-term__ln ui-term__sum" data-term-out><span className="ui-term__key">Mémoire</span><span className="ui-term__val">3,1 Go</span><span className="ui-term__dim">sur {ram}</span></div>
          <div className="ui-term__ln ui-term__done" data-term-out data-term-done><span className="ui-term__ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 8.3 2.4 2.4 4.6-5" /></svg></span><b>En ligne</b><span className="ui-term__dim">en 3,84 s</span></div>
          <div className="ui-term__ln ui-term__cmd" data-term-next><span className="ui-term__cwd">~/<span className="ui-term__up">srv/</span>{titre.slice(0, 8)}</span><span className="ui-term__sig">$</span><span className="ui-term__typed"></span><i className="ui-term__caret" aria-hidden="true"></i></div>
        </div>
      </div>
    </div>
  );
}

// The window that holds the console: the lit glass ground of the kit behind it
// The page's one effect (taste-skill: one effect a page): the hero's window carries it, the others are flat.
export function FenetreConsole(props: Parameters<typeof Console>[0] & { seed?: number; effet?: boolean }) {
  const fx = props.effet === false ? {} : { "data-fx": "fluted-glass", "data-fx-seed": props.seed ?? 7 };
  return (
    <div className="frame fenetre-console" data-visual {...fx}>
      <div className="stage"><div className="at-rise fit" style={{ ["--ax" as string]: "40px", ["--ay" as string]: "40px" }} data-ui-loop>
        <Console {...props} />
      </div></div>
    </div>
  );
}

// The panel shown as its four areas: what the customer manages, in the customer's words
export function PanelDemo() {
  const zones: [string, string][] = [
    ["Console en direct", "Démarrez, arrêtez et tapez vos commandes, avec le journal du serveur qui défile."],
    ["Fichiers", "Éditeur en ligne et accès SFTP pour les configurations, les mondes et les plugins."],
    ["Mods et plugins", "Recherche dans CurseForge, Modrinth ou le Workshop et installation en un clic."],
    ["Sauvegardes", "Sauvegarde à la demande ou chaque nuit, restauration en un clic vers n'importe quel point."],
  ];
  return (
    <div className="grid grid--top">
      <div className="span-5 stack-6">
        <div className="section-head">
          <h2>Le panel Checkpoint pour piloter votre serveur</h2>
          <p>Tout se règle depuis le navigateur, du premier démarrage aux sauvegardes.</p>
        </div>
        <Fiche lignes={zones} />
      </div>
      <div className="span-6 start-7"><FenetreConsole titre="panel" cmd="redemarrer" effet={false} /></div>
    </div>
  );
}
