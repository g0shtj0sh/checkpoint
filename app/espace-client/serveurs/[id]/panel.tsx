"use client";

import { useEffect, useRef, useState } from "react";
import type { Serveur } from "@/lib/espace";

// The game server's control panel, in the manner of Pterodactyl: power controls, a live console that
// answers commands, live resource graphs, files, backups, players, network and startup settings.
// Demonstration account: the server is simulated in the page; nothing runs on a real machine.

type Etat = "en ligne" | "arrêté" | "démarrage" | "arrêt";
type Ligne = { t: string; texte: string; type?: "info" | "warn" | "cmd" | "ok" };
const ONGLETS = ["Console", "Fichiers", "Sauvegardes", "Joueurs", "Réseau", "Paramètres"] as const;
type Onglet = (typeof ONGLETS)[number];

const heure = () => new Date().toLocaleTimeString("fr-FR", { hour12: false });
const JOUEURS = ["Nova_77", "Kaelith", "PixelMoustache", "Brindille", "Zorak", "LunaCraft"];

const DEMARRAGE = [
  "Starting minecraft server version 1.21.10",
  "Loading properties",
  "Default game type: SURVIVAL",
  "Starting Minecraft server on *:25565",
  "Using epoll channel type",
  "Preparing level \"world\"",
  "Preparing start region for dimension minecraft:overworld",
  "Loaded 3 plugins: EssentialsX, LuckPerms, WorldEdit",
  "Done (4.217s)! For help, type \"help\"",
];

const FICHIERS: Record<string, string> = {
  "server.properties": "motd=Survie entre amis §a| Checkpoint\nserver-port=25565\nmax-players=20\ndifficulty=normal\ngamemode=survival\npvp=true\nview-distance=10\nsimulation-distance=8\nwhite-list=true\nonline-mode=true\nspawn-protection=16",
  "ops.json": "[\n  { \"name\": \"Nova_77\", \"level\": 4, \"bypassesPlayerLimit\": false }\n]",
  "whitelist.json": "[\n  { \"name\": \"Nova_77\" },\n  { \"name\": \"Kaelith\" },\n  { \"name\": \"PixelMoustache\" },\n  { \"name\": \"Brindille\" },\n  { \"name\": \"Zorak\" },\n  { \"name\": \"LunaCraft\" }\n]",
  "eula.txt": "# Accepted through the Checkpoint panel\neula=true",
  "plugins/EssentialsX.jar": "", "plugins/LuckPerms.jar": "", "plugins/WorldEdit.jar": "",
  "world/": "", "world_nether/": "", "world_the_end/": "", "logs/latest.log": "",
};
const TAILLES: Record<string, string> = {
  "server.properties": "1,4 Ko", "ops.json": "92 o", "whitelist.json": "210 o", "eula.txt": "52 o", "plugins/EssentialsX.jar": "3,1 Mo",
  "plugins/LuckPerms.jar": "1,7 Mo", "plugins/WorldEdit.jar": "4,8 Mo", "world/": "9,2 Go", "world_nether/": "1,6 Go", "world_the_end/": "410 Mo", "logs/latest.log": "38 Ko",
};

function Courbe({ valeurs, max, unite }: { valeurs: number[]; max: number; unite: string }) {
  const w = 240, h = 56;
  const pts = valeurs.map((v, i) => `${(i / Math.max(1, valeurs.length - 1)) * w},${h - (Math.min(v, max) / max) * (h - 4) - 2}`).join(" ");
  return (
    <svg className="pn-courbe" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={`Dernière valeur : ${valeurs.at(-1)} ${unite}`}>
      <polyline points={`0,${h} ${pts} ${w},${h}`} className="pn-courbe__aire" />
      <polyline points={pts} className="pn-courbe__ligne" />
    </svg>
  );
}

export function Panel({ serveur }: { serveur: Serveur }) {
  const [onglet, setOnglet] = useState<Onglet>("Console");
  const [etat, setEtat] = useState<Etat>("en ligne");
  const [lignes, setLignes] = useState<Ligne[]>(() => DEMARRAGE.map((texte): Ligne => ({ t: "09:02:14", texte, type: "info" })).concat([
    { t: "09:14:52", texte: "Nova_77 joined the game", type: "ok" }, { t: "09:16:03", texte: "Kaelith joined the game", type: "ok" },
  ]));
  const [saisie, setSaisie] = useState("");
  const [cpu, setCpu] = useState<number[]>(() => Array.from({ length: 30 }, (_, i) => 30 + Math.round(Math.sin(i / 3) * 12)));
  const [ram, setRam] = useState<number[]>(() => Array.from({ length: 30 }, () => 3400));
  const [reseau, setReseau] = useState<number[]>(() => Array.from({ length: 30 }, (_, i) => 120 + (i % 5) * 20));
  const [connectes, setConnectes] = useState<string[]>(JOUEURS.slice(0, 6));
  const [fichier, setFichier] = useState<string | null>(null);
  const [sauvegardes, setSauvegardes] = useState([
    { nom: "Sauvegarde automatique", date: "Aujourd'hui, 09:12", taille: "1,8 Go" },
    { nom: "Avant mise à jour 1.21.10", date: "22 nov. 2026, 20:41", taille: "1,7 Go" },
    { nom: "Sauvegarde automatique", date: "21 nov. 2026, 09:12", taille: "1,7 Go" },
  ]);
  const [enCours, setEnCours] = useState(false);
  const fin = useRef<HTMLDivElement>(null);

  const ecrire = (texte: string, type: Ligne["type"] = "info") => setLignes((l) => [...l.slice(-200), { t: heure(), texte, type }]);

  // live resources and the occasional log line while the server runs
  useEffect(() => {
    const id = setInterval(() => {
      if (etat !== "en ligne") return;
      setCpu((v) => [...v.slice(1), Math.max(8, Math.min(95, v.at(-1)! + Math.round((Math.random() - 0.5) * 18)))]);
      setRam((v) => [...v.slice(1), Math.max(2600, Math.min(6200, v.at(-1)! + Math.round((Math.random() - 0.45) * 120)))]);
      setReseau((v) => [...v.slice(1), Math.max(40, Math.round(80 + Math.random() * 220))]);
      if (Math.random() < 0.12) ecrire(["Saving the game (auto-save)", "Saved the game", "Can't keep up! Is the server overloaded? Running 2051ms behind", "[EssentialsX] Kaelith a reçu un kit de départ"][Math.floor(Math.random() * 4)], Math.random() < 0.2 ? "warn" : "info");
    }, 2000);
    return () => clearInterval(id);
  }, [etat]);

  useEffect(() => { fin.current?.scrollTo({ top: fin.current.scrollHeight }); }, [lignes]);

  const demarrer = () => {
    if (etat !== "arrêté") return;
    setEtat("démarrage");
    DEMARRAGE.forEach((t, i) => setTimeout(() => ecrire(t, i === DEMARRAGE.length - 1 ? "ok" : "info"), 350 * (i + 1)));
    setTimeout(() => setEtat("en ligne"), 350 * (DEMARRAGE.length + 1));
  };
  const arreter = (puis?: () => void) => {
    if (etat !== "en ligne") return;
    setEtat("arrêt");
    ["Stopping the server", "Stopping server", "Saving players", "Saving worlds", "Saving chunks for level 'ServerLevel[world]'/minecraft:overworld", "ThreadedAnvilChunkStorage: All dimensions are saved"]
      .forEach((t, i) => setTimeout(() => ecrire(t), 300 * (i + 1)));
    setTimeout(() => { setEtat("arrêté"); setConnectes([]); setCpu((v) => [...v.slice(1), 0]); ecrire("Le conteneur s'est arrêté.", "warn"); puis?.(); }, 2200);
  };
  const redemarrer = () => arreter(() => setTimeout(() => {
    setEtat("démarrage");
    DEMARRAGE.forEach((t, i) => setTimeout(() => ecrire(t, i === DEMARRAGE.length - 1 ? "ok" : "info"), 350 * (i + 1)));
    setTimeout(() => { setEtat("en ligne"); setConnectes(JOUEURS.slice(0, 2)); }, 350 * (DEMARRAGE.length + 1));
  }, 400));

  const commande = (e: React.FormEvent) => {
    e.preventDefault();
    const c = saisie.trim();
    if (!c) return;
    setSaisie("");
    ecrire(`> ${c}`, "cmd");
    if (etat !== "en ligne") return ecrire("Le serveur est arrêté : démarrez-le pour envoyer des commandes.", "warn");
    const [mot, ...reste] = c.replace(/^\//, "").split(" ");
    const arg = reste.join(" ");
    const rep: Record<string, () => void> = {
      help: () => ecrire("Commandes : help, list, say <message>, time set <day|night>, weather <clear|rain>, op <joueur>, kick <joueur>, save-all, stop"),
      list: () => ecrire(`There are ${connectes.length} of a max of ${serveur.joueursMax} players online: ${connectes.join(", ") || "personne"}`),
      say: () => ecrire(`[Server] ${arg || "…"}`),
      time: () => ecrire(`Set the time to ${arg.includes("night") ? 13000 : 1000}`, "ok"),
      weather: () => ecrire(`Set the weather to ${arg.includes("rain") ? "rain" : "clear"}`, "ok"),
      op: () => ecrire(arg ? `Made ${arg} a server operator` : "Usage : op <joueur>", arg ? "ok" : "warn"),
      kick: () => { if (connectes.includes(arg)) { setConnectes((j) => j.filter((x) => x !== arg)); ecrire(`Kicked ${arg}: Kicked by an operator`, "ok"); } else ecrire(`Joueur introuvable : ${arg || "?"}`, "warn"); },
      "save-all": () => { ecrire("Saving the game (this may take a moment!)"); setTimeout(() => ecrire("Saved the game", "ok"), 900); },
      stop: () => arreter(),
    };
    (rep[mot] ?? (() => ecrire(`Unknown or incomplete command, see below for error : ${mot}<--[HERE]`, "warn")))();
  };

  const sauvegarder = () => {
    setEnCours(true);
    setTimeout(() => { setSauvegardes((s) => [{ nom: "Sauvegarde manuelle", date: "À l'instant", taille: "1,8 Go" }, ...s]); setEnCours(false); }, 2200);
  };

  const enLigne = etat === "en ligne";
  const ramMo = ram.at(-1)!;

  return (
    <div className="pn">
      <header className="pn-tete">
        <div className="pn-titre">
          <a className="pn-fil" href="/espace-client/serveurs">Serveurs</a>
          <h1>{serveur.nom}</h1>
          <p className="ec-muted">{serveur.offre} · {serveur.logiciel} {serveur.version} · <span className="ec-mono">{serveur.adresse}:{serveur.port}</span></p>
        </div>
        <div className="pn-alim">
          <span className={`ec-etat ${enLigne ? "ec-etat--ok" : etat === "arrêté" ? "ec-etat--ko" : "ec-etat--attente"}`}><span />{etat === "en ligne" ? "En ligne" : etat === "arrêté" ? "Arrêté" : etat === "démarrage" ? "Démarrage…" : "Arrêt…"}</span>
          <button className="btn btn--secondary pn-btn pn-btn--ok" type="button" onClick={demarrer} disabled={etat !== "arrêté"}>Démarrer</button>
          <button className="btn btn--secondary pn-btn" type="button" onClick={redemarrer} disabled={!enLigne}>Redémarrer</button>
          <button className="btn btn--secondary pn-btn pn-btn--ko" type="button" onClick={() => arreter()} disabled={!enLigne}>Arrêter</button>
        </div>
      </header>

      <div className="pn-onglets" role="tablist" aria-label="Panel du serveur">
        {ONGLETS.map((o) => (
          <button key={o} role="tab" type="button" aria-selected={onglet === o} className={onglet === o ? "is-actif" : undefined} onClick={() => setOnglet(o)}>{o}</button>
        ))}
      </div>

      {onglet === "Console" && (
        <div className="pn-console-grille" role="tabpanel">
          <div className="pn-terminal">
            <div className="pn-terminal__sortie" ref={fin} aria-live="polite">
              {lignes.map((l, i) => <div key={i} className={`pn-l pn-l--${l.type ?? "info"}`}><span>[{l.t} INFO]</span> {l.texte}</div>)}
            </div>
            <form className="pn-terminal__saisie" onSubmit={commande}>
              <span aria-hidden="true">$</span>
              <input value={saisie} onChange={(e) => setSaisie(e.target.value)} placeholder={enLigne ? "Tapez une commande, par exemple help ou list" : "Serveur arrêté"} aria-label="Commande du serveur" autoComplete="off" spellCheck={false} />
            </form>
          </div>
          <div className="pn-stats">
            <div className="pn-stat"><span>Processeur</span><b>{enLigne ? cpu.at(-1) : 0} %</b><small>sur {serveur.cpu} %</small><Courbe valeurs={cpu} max={100} unite="%" /></div>
            <div className="pn-stat"><span>Mémoire</span><b>{enLigne ? (ramMo / 1024).toFixed(1).replace(".", ",") : "0"} Go</b><small>sur {serveur.ram / 1024} Go</small><Courbe valeurs={ram} max={serveur.ram} unite="Mo" /></div>
            <div className="pn-stat"><span>Réseau</span><b>{enLigne ? reseau.at(-1) : 0} Ko/s</b><small>entrant et sortant</small><Courbe valeurs={reseau} max={400} unite="Ko/s" /></div>
            <div className="pn-stat"><span>Joueurs</span><b>{connectes.length} / {serveur.joueursMax}</b><small>Disque 12,6 / 40 Go</small></div>
          </div>
        </div>
      )}

      {onglet === "Fichiers" && (
        <div className="pn-fichiers" role="tabpanel">
          <ul className="pn-arbo">
            {Object.keys(FICHIERS).map((f) => (
              <li key={f}><button type="button" className={fichier === f ? "is-actif" : undefined} onClick={() => setFichier(f)} disabled={!FICHIERS[f]}>
                <span className="pn-type">{f.endsWith("/") ? "📁" : f.endsWith(".jar") ? "☕" : "📄"}</span>{f}<small>{TAILLES[f]}</small>
              </button></li>
            ))}
          </ul>
          <div className="pn-editeur">
            {fichier && FICHIERS[fichier] ? (
              <>
                <div className="pn-editeur__tete"><b>{fichier}</b><button className="btn btn--primary pn-btn" type="button" onClick={() => ecrire(`Fichier ${fichier} enregistré`, "ok")}>Enregistrer</button></div>
                <textarea className="ec-mono" defaultValue={FICHIERS[fichier]} spellCheck={false} aria-label={`Contenu de ${fichier}`} />
              </>
            ) : <p className="ec-muted">Choisissez un fichier texte pour l&apos;ouvrir. Les dossiers et les fichiers .jar se gèrent aussi en SFTP.</p>}
          </div>
        </div>
      )}

      {onglet === "Sauvegardes" && (
        <div className="ec-carte" role="tabpanel">
          <div className="ec-carte__tete"><h2>Sauvegardes</h2><button className="btn btn--primary pn-btn" type="button" onClick={sauvegarder} disabled={enCours}>{enCours ? "Sauvegarde en cours…" : "Créer une sauvegarde"}</button></div>
          <p className="ec-muted">Une sauvegarde automatique est faite chaque nuit ; les 7 dernières sont gardées.</p>
          <ul className="ec-liste">
            {sauvegardes.map((b, i) => (
              <li key={i}><span><b>{b.nom}</b><small>{b.date} · {b.taille}</small></span><button className="btn btn--secondary pn-btn" type="button" onClick={() => ecrire(`Restauration de « ${b.nom} » planifiée au prochain redémarrage`, "warn")}>Restaurer</button></li>
            ))}
          </ul>
        </div>
      )}

      {onglet === "Joueurs" && (
        <div className="ec-carte" role="tabpanel">
          <div className="ec-carte__tete"><h2>Joueurs connectés</h2><span className="ec-muted">{connectes.length} / {serveur.joueursMax}</span></div>
          {connectes.length ? (
            <ul className="ec-liste">
              {connectes.map((j) => (
                <li key={j}><span className="pn-joueur"><span className="ec-avatar">{j[0]}</span><b>{j}</b></span><button className="btn btn--secondary pn-btn" type="button" onClick={() => { setConnectes((c) => c.filter((x) => x !== j)); ecrire(`Kicked ${j}: Kicked by an operator`, "ok"); }}>Expulser</button></li>
              ))}
            </ul>
          ) : <p className="ec-muted">Personne n&apos;est connecté{enLigne ? "" : " : le serveur est arrêté"}.</p>}
        </div>
      )}

      {onglet === "Réseau" && (
        <div className="ec-carte" role="tabpanel">
          <div className="ec-carte__tete"><h2>Réseau</h2></div>
          <ul className="ec-liste">
            <li><span><b>Adresse de connexion</b><small>À donner aux joueurs</small></span><span className="ec-mono">{serveur.adresse}</span></li>
            <li><span><b>Port principal</b><small>TCP, Minecraft Java</small></span><span className="ec-mono">{serveur.port}</span></li>
            <li><span><b>Port Bedrock</b><small>UDP, via Geyser</small></span><span className="ec-mono">19132</span></li>
            <li><span><b>Protection anti-DDoS</b><small>Filtrage XDP permanent</small></span><em className="ec-pastille ec-pastille--ok">Active</em></li>
          </ul>
        </div>
      )}

      {onglet === "Paramètres" && (
        <div className="ec-grille" role="tabpanel">
          <section className="ec-carte">
            <div className="ec-carte__tete"><h2>Accès SFTP</h2></div>
            <ul className="ec-liste">
              <li><span><b>Hôte</b></span><span className="ec-mono">sftp://{serveur.adresse}:2022</span></li>
              <li><span><b>Utilisateur</b></span><span className="ec-mono">alex.survie-entre-amis</span></li>
              <li><span><b>Mot de passe</b><small>Celui de votre compte</small></span><span className="ec-mono">••••••••</span></li>
            </ul>
          </section>
          <section className="ec-carte">
            <div className="ec-carte__tete"><h2>Démarrage</h2></div>
            <ul className="ec-liste">
              <li><span><b>Logiciel</b></span><span>{serveur.logiciel}</span></li>
              <li><span><b>Version</b></span><span>{serveur.version}</span></li>
              <li><span><b>Mémoire allouée</b></span><span>{serveur.ram} Mo</span></li>
              <li><span><b>Commande</b></span><span className="ec-mono">java -Xms128M -Xmx{serveur.ram}M -jar server.jar</span></li>
            </ul>
            <div className="btn-row"><button className="btn btn--secondary pn-btn" type="button" onClick={() => ecrire("Réinstallation demandée : les fichiers seront remplacés au prochain démarrage", "warn")}>Réinstaller le serveur</button></div>
          </section>
        </div>
      )}
      <p className="ec-note">Compte de démonstration : le serveur, ses joueurs et ses mesures sont simulés dans la page.</p>
    </div>
  );
}
