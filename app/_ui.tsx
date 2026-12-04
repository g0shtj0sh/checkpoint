import { connection } from "next/server";
import { NOTE_GLOBALE, parMois, prixAppel, type Avis, type Jeu } from "@/lib/catalogue";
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

// Five stars drawn in SVG: a row in the faint ink, and the same row in the accent cut to the rating (4,6 = 92 % of the width)
const ETOILE = "M12 2.6l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.6l-5.9 3.2 1.2-6.6L2.4 9.6l6.7-.9z";
function RangeeEtoiles() {
  return (
    <svg viewBox="0 0 120 24" aria-hidden="true" focusable="false">
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={ETOILE} transform={`translate(${i * 24} 0)`} />)}
    </svg>
  );
}

export function Etoiles({ note }: { note: number }) {
  return (
    <span className="etoiles" role="img" aria-label={`${note.toLocaleString("fr-FR")} sur 5`} style={{ ["--note" as string]: note }}>
      <span className="etoiles__vide"><RangeeEtoiles /></span>
      <span className="etoiles__plein"><RangeeEtoiles /></span>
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

// Breadcrumb of the deep pages: Accueil / Serveurs de jeux / Minecraft (the last item is the page itself)
export function Ariane({ chemin }: { chemin: [string, string?][] }) {
  const tout: [string, string?][] = [["Accueil", "/"], ...chemin];
  return (
    <nav className="ariane" aria-label="Fil d'Ariane">
      <ol>
        {tout.map(([nom, href], i) => (
          <li key={nom}>{href && i < tout.length - 1 ? <a href={href}>{nom}</a> : <span aria-current="page">{nom}</span>}</li>
        ))}
      </ol>
    </nav>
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
      <p className="t-small muted">{jeu.bientot ? "Bientôt disponible" : `À partir de ${parMois(prix!)}`}</p>
    </>
  );
  return jeu.bientot ? (
    <div className="card card--open span-3 carte-jeu is-bientot">{contenu}</div>
  ) : (
    <a className="card card--open span-3 carte-jeu" href={`/jeux/${jeu.slug}`}>{contenu}</a>
  );
}

// Reviews: only those about the page's subject (a game, "vps" or "bot"); on the home page, no subject = all of them.
// With few relevant reviews the page shows fewer cards rather than off-topic ones.
export async function AvisClients({ jeu, sujet, titre }: { jeu?: string; sujet?: "vps" | "bot"; titre: string }) {
  await connection(); // the database is read at request time, never during the build
  let avis: Avis[] = [];
  try {
    avis = await listerAvis(jeu ? `jeu:${jeu}` : sujet);
  } catch (e) {
    console.error("Avis indisponibles :", e);
  }
  if (!avis.length) return null;
  const montres = avis.slice(0, 3);
  return (
    <div className="stack-6">
      <div className="section-head--row">
        <div><h2>{titre}</h2><NoteClients /></div>
      </div>
      <div className="avis" data-n={montres.length} style={{ ["--n" as string]: montres.length }}>
        {montres.map((a) => (
          <figure key={a.auteur + a.date} className="card">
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

// The panel's console, live: the kit's terminal fragment, rewritten for a start (a game server by default,
// a Discord bot with its own steps through the props)
type EtapeConsole = [nom: string, valeur: string, duree: string];
const ETAPES_JEU = (ram: string): EtapeConsole[] => [
  ["monde chargé", ram, "1,21 s"], ["mods activés", "14", "868 ms"], ["port ouvert", "tcp", "41 ms"], ["supervision branchée", "grafana", "377 ms"],
];

export function Console({ titre = "minecraft", cmd = "demarrer", ram = "8 Go", joueurs = "0 sur 50", etapes, libelleJoueurs = "Joueurs", memoire = "3,1 Go" }: {
  titre?: string; cmd?: string; ram?: string; joueurs?: string; etapes?: EtapeConsole[]; libelleJoueurs?: string; memoire?: string;
}) {
  const lignes = etapes ?? ETAPES_JEU(ram);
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
          <div className="ui-term__ln ui-term__meter" data-term-out data-term-meter><span className="ui-term__bar" style={{ ["--p" as string]: 1 }}><i></i></span><span className="ui-term__count" data-term-count>{lignes.length}{"\u00a0"}sur{"\u00a0"}{lignes.length}{"\u00a0"}étapes</span></div>
          {lignes.map(([nom, val, duree]) => (
            <div key={nom} className="ui-term__ln ui-term__log" data-term-out data-term-step>{COCHE}<span className="ui-term__path">{nom}</span><span className="ui-term__n">{val}</span><span className="ui-term__t">{duree}</span></div>
          ))}
          <div className="ui-term__ln ui-term__gap" data-term-out aria-hidden="true"></div>
          <div className="ui-term__ln ui-term__sum" data-term-out><span className="ui-term__key">{libelleJoueurs}</span><span className="ui-term__val">{joueurs}</span></div>
          <div className="ui-term__ln ui-term__sum" data-term-out><span className="ui-term__key">Mémoire</span><span className="ui-term__val">{memoire}</span><span className="ui-term__dim">sur {ram}</span></div>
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
  // without the effect: the console alone, no frame around it (it still types its lines on a loop)
  if (props.effet === false) return <div className="console-seule" data-ui-pause-host><div data-ui-loop><Console {...props} /></div></div>;
  const fx = { "data-fx": "fluted-glass", "data-fx-seed": props.seed ?? 7 };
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
  const zones: [string, string, string][] = [
    ["terminal", "Console en direct", "Démarrez, arrêtez et tapez vos commandes, avec le journal du serveur qui défile."],
    ["dossier", "Fichiers", "Éditeur en ligne et accès SFTP pour les configurations, les mondes et les plugins."],
    ["paquet", "Mods et plugins", "Recherche dans CurseForge, Modrinth ou le Workshop et installation en un clic."],
    ["sauvegarde", "Sauvegardes", "Sauvegarde à la demande ou chaque nuit, restauration en un clic vers n'importe quel point."],
  ];
  return (
    <div className="grid grid--top">
      <div className="span-5 stack-6">
        <div className="section-head">
          <h2>Le panel Checkpoint pour piloter votre serveur</h2>
          <p>Tout se règle depuis le navigateur, du premier démarrage aux sauvegardes.</p>
        </div>
        <ul className="zones">{zones.map(([ic, t, p]) => <li key={t}><Icone nom={ic} /><div><h3>{t}</h3><p>{p}</p></div></li>)}</ul>
      </div>
      <div className="span-6 start-7"><FenetreConsole titre="panel" cmd="redemarrer" effet={false} /></div>
    </div>
  );
}

// Line icons (Lucide, ISC) for the site's own features, drawn in the accent
const TRACES: Record<string, string> = {
  cpu: "M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 9h6v6H9z",
  bouclier: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1zM9 12l2 2 4-4",
  panel: "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 9h18M9 21V9",
  support: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3",
  prix: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42zM7.5 7.5h.01",
  eclair: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
  terminal: "M4 17l6-6-6-6M12 19h8",
  dossier: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z",
  paquet: "M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73zM12 22V12M3.3 7l8.7 5 8.7-5",
  sauvegarde: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M12 7v5l4 2",
  activite: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  article: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8",
  livre: "M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
  outil: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",
  robot: "M12 8V4H8M4 8h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 13v2M15 13v2",
  grille: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
};

export function Icone({ nom }: { nom: keyof typeof TRACES | string }) {
  return <span className="ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={TRACES[nom] ?? TRACES.eclair} /></svg></span>;
}

// A real product logo in its own colours (public/icons, SVG Logos CC0 / Simple Icons CC0)
export function Logo({ fichier, nom }: { fichier: string; nom: string }) {
  return <span className="ico ico--logo"><img src={`/icons/${fichier}.svg`} alt={nom} width={26} height={26} /></span>;
}

// The hero mosaic: six games' official art, each a link to its page
export function Mosaique({ jeux }: { jeux: Jeu[] }) {
  return (
    <div className="mosaique">
      {jeux.slice(0, 6).map((j, i) => (
        <a key={j.slug} href={`/jeux/${j.slug}`} style={{ ["--i" as string]: i }}>
          <img src={`/images/jeux/${j.slug}-480.jpg`} alt={`Serveur ${j.nom}`} width={480} height={320} {...(i < 3 ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} />
          <span>{j.nom}</span>
        </a>
      ))}
    </div>
  );
}

// The hero collage: the games' official art scattered on depth layers. Each card floats on its own cycle and leans
// with the pointer by its depth (--pf); the far ones are smaller, dimmer and slightly blurred.
const COLLAGE: { slug: string; x: number; y: number; w: number; r: number; pf: number }[] = [
  { slug: "fivem", x: 56, y: 8, w: 300, r: -6, pf: 0.95 },
  { slug: "minecraft", x: 86, y: 26, w: 330, r: 4, pf: 1.2 },
  { slug: "garrys-mod", x: 74, y: 47, w: 240, r: 5, pf: 0.7 },
  { slug: "unturned", x: 70, y: 80, w: 270, r: -5, pf: 1.05 },
  { slug: "satisfactory", x: 93, y: 64, w: 220, r: -7, pf: 0.55 },
  { slug: "unturned", x: 84, y: 4, w: 190, r: 8, pf: 0.4 },
  { slug: "fivem", x: 98, y: 93, w: 230, r: 6, pf: 0.6 },
  { slug: "satisfactory", x: 52, y: 90, w: 180, r: -4, pf: 0.35 },
  { slug: "arma-reforger", x: 42, y: 22, w: 160, r: 7, pf: 0.3 },
  { slug: "minecraft", x: 46, y: 66, w: 170, r: -8, pf: 0.3 },
  { slug: "garrys-mod", x: 99, y: 44, w: 170, r: -3, pf: 0.35 },
];

export function HeroCollage() {
  return (
    <div className="hn-collage">
      {COLLAGE.map((c, i) => {
        const prof = Math.min(1, c.pf);
        return (
          <div key={`${c.slug}-${i}`} className="hn-item" style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.w, ["--pf" as string]: c.pf, ["--d" as string]: `${(i * 0.73) % 4}s`, ["--t" as string]: `${7 + (i % 4) * 0.7}s` }}>
            <div className="hn-flotte">
              <div className="hn-carte" style={{ transform: `translate(-50%, -50%) rotate(${c.r}deg)`, opacity: 0.45 + prof * 0.55, filter: prof < 0.5 ? `blur(${(0.5 - prof) * 3}px)` : undefined }}>
                <img src={`/images/jeux/${c.slug}-${c.w > 240 ? 960 : 480}.jpg`} alt="" width={c.w} height={Math.round(c.w * 0.6)} {...(i < 4 ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// A mega-menu entry: an icon tile (a game's art, a product logo or a line icon), the name and one detail line.
// Without href the entry is not a link (a game that is not on sale yet).
export function EntreeMenu({ href, nom, detail, image, logo, icone }: { href?: string; nom: string; detail: string; image?: string; logo?: string; icone?: string }) {
  const contenu = (
    <>
      <span className={"mi__ico" + (image ? " mi__ico--photo" : "")} aria-hidden="true">
        {image ? <img src={image} alt="" width={40} height={40} loading="lazy" /> : logo ? <img src={`/icons/${logo}.svg`} alt="" width={22} height={22} /> : <svg viewBox="0 0 24 24"><path d={TRACES[icone ?? "eclair"]} /></svg>}
      </span>
      <b>{nom}<small>{detail}</small></b>
    </>
  );
  return href ? <a className="mi" href={href}>{contenu}</a> : <div className="mi mi--inactif" aria-disabled="true">{contenu}</div>;
}

// Network port of each game's server, shown in the hero console
const PORTS: Record<string, string> = {
  minecraft: "25565", fivem: "30120", redm: "30120", rust: "28015", palworld: "8211", valheim: "2456", "ark-survival-ascended": "7777",
  "ark-survival-evolved": "7777", "7-days-to-die": "26900", "garrys-mod": "27015", dayz: "2302", unturned: "27015", satisfactory: "7777",
  terraria: "7777", "arma-reforger": "2001", "farming-simulator-25": "10823", hytale: "5520",
};

// A game page's hero: the game's own key art in 16:9, and in its lower-left corner a small console that
// starts the server line by line, then counts the players in, on a loop
export function AfficheJeu({ jeu }: { jeu: Jeu }) {
  const p = jeu.paliers[0];
  const lignes: [string, string][] = [
    ["monde chargé", p.libelle],
    [jeu.slug === "minecraft" ? "plugins activés" : "mods activés", "12"],
    ["port ouvert", `${PORTS[jeu.slug] ?? "27015"}/tcp`],
    ["anti‑DDoS actif", "xdp"],
  ];
  return (
    <div className="affiche-jeu">
      <img className="affiche-jeu__img" src={`/images/jeux/${jeu.slug}-paysage.jpg`} alt={`Visuel officiel de ${jeu.nom}`} width={1280} height={720} fetchPriority="high" />
      <div className="console-jeu" aria-hidden="true">
        <div className="console-jeu__tete"><span className="ui-dots"><i></i><i></i><i></i></span><b>panel</b><span>{jeu.nom.toLowerCase()}</span></div>
        <div className="console-jeu__corps">
          <div className="console-jeu__cmd">~/srv $ <b>demarrer</b><span className="console-jeu__curseur" /></div>
          <div className="console-jeu__barre"><i /></div>
          {lignes.map(([t, v], i) => (
            <div key={t} className="console-jeu__ligne" style={{ ["--i" as string]: i }}><span className="console-jeu__coche">✓</span>{t}<span>{v}</span></div>
          ))}
          <div className="console-jeu__ligne console-jeu__etat" style={{ ["--i" as string]: lignes.length }}>
            <span className="console-jeu__point" />En ligne<span>joueurs <b className="console-jeu__joueurs" /></span>
          </div>
        </div>
      </div>
    </div>
  );
}
