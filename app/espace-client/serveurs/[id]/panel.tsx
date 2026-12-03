"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Extensions, Fichiers, Joueurs, LicenceFiveM, ReglagesJeu, Sauvegardes, Taches } from "./outils";
import type { CommandeServeur, Journal, Serveur } from "@/lib/serveurs";

// Panel réel d'un serveur de jeu : l'état, les mesures et le journal viennent de la base, tenue à jour
// par le provisionneur de la VM. Les boutons n'agissent pas directement : ils déposent une commande
// (serveur_commandes) que le provisionneur exécute. Aucune donnée n'est inventée dans la page.

type Etat = Serveur & { adresse?: string | null; jeuNom: string };
const ONGLETS = ["Console", "Réseau", "Réglages", "Extensions", "Joueurs", "Fichiers", "Sauvegardes", "Tâches", "Paramètres"] as const;
type Onglet = (typeof ONGLETS)[number];
const SEULEMENT_MC: Onglet[] = ["Extensions", "Joueurs"];

const LIBELLES: Record<string, { libelle: string; classe: string }> = {
  creation: { libelle: "Création", classe: "attente" }, installation: { libelle: "Installation", classe: "attente" },
  en_ligne: { libelle: "En ligne", classe: "ok" }, demarrage: { libelle: "Démarrage…", classe: "attente" },
  arret: { libelle: "Arrêt…", classe: "attente" }, arrete: { libelle: "Arrêté", classe: "ko" },
  erreur: { libelle: "Erreur", classe: "ko" }, suppression: { libelle: "Suppression…", classe: "attente" }, supprime: { libelle: "Supprimé", classe: "ko" },
};
const ACTIONS_LIB: Record<string, string> = { demarrer: "Démarrage", arreter: "Arrêt", redemarrer: "Redémarrage", console: "Commande", supprimer: "Suppression" };
const ETAPES = [
  { cle: "paye", libelle: "Commande payée" },
  { cle: "creation", libelle: "Création du conteneur et attribution du port" },
  { cle: "installation", libelle: "Installation du jeu" },
  { cle: "en_ligne", libelle: "Serveur en ligne" },
];

const heure = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { hour12: false, timeZone: "Europe/Paris" });
const go = (mo: number) => (mo / 1024).toFixed(1).replace(".", ",");

function Courbe({ valeurs, max, unite }: { valeurs: number[]; max: number; unite: string }) {
  const w = 240, h = 56;
  if (valeurs.length < 2) return null;
  const pts = valeurs.map((v, i) => `${(i / (valeurs.length - 1)) * w},${h - (Math.min(v, max) / max) * (h - 4) - 2}`).join(" ");
  return (
    <svg className="pn-courbe" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={`Dernière valeur : ${valeurs.at(-1)} ${unite}`}>
      <polyline points={`0,${h} ${pts} ${w},${h}`} className="pn-courbe__aire" />
      <polyline points={pts} className="pn-courbe__ligne" />
    </svg>
  );
}

export function Panel({ id, initial }: { id: string; initial: Etat }) {
  const [s, setS] = useState<Etat>(initial);
  const [journal, setJournal] = useState<Journal[]>([]);
  const [commandes, setCommandes] = useState<CommandeServeur[]>([]);
  const [cpu, setCpu] = useState<number[]>([]);
  const [ram, setRam] = useState<number[]>([]);
  const [onglet, setOnglet] = useState<Onglet>("Console");
  const [saisie, setSaisie] = useState("");
  const [alerte, setAlerte] = useState<string | null>(null);
  const [popup, setPopup] = useState<string | null>(null);
  const [lignesLocales, setLignesLocales] = useState<Journal[]>([]);
  const [hors, setHors] = useState(false);
  const [disparu, setDisparu] = useState(false);
  const [confirmer, setConfirmer] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const sortie = useRef<HTMLDivElement>(null);
  const derniere = useRef<string | null>(null);

  const charger = useCallback(async () => {
    try {
      const r = await fetch(`/api/espace-client/serveurs/${id}`, { cache: "no-store" });
      if (r.status === 404) { setDisparu(true); return; }
      if (!r.ok) { setHors(true); return; }
      const d: { serveur: Etat; journal: Journal[]; commandes: CommandeServeur[] } = await r.json();
      setHors(false);
      setS((avant) => ({ ...d.serveur, jeuNom: avant.jeuNom }));
      setJournal(d.journal);
      setCommandes(d.commandes);
      // une mesure n'est ajoutée aux courbes que si le provisionneur l'a renouvelée
      if (d.serveur.maj_le && d.serveur.maj_le !== derniere.current) {
        derniere.current = d.serveur.maj_le;
        if (d.serveur.cpu_pct != null) setCpu((v) => [...v.slice(-29), Math.round(d.serveur.cpu_pct!)]);
        if (d.serveur.ram_utilisee_mo != null) setRam((v) => [...v.slice(-29), d.serveur.ram_utilisee_mo!]);
      }
    } catch {
      setHors(true);
    }
  }, [id]);

  useEffect(() => {
    if (disparu) return;
    const premier = setTimeout(charger, 0);
    const minuterie = setInterval(charger, 2000);
    return () => { clearTimeout(premier); clearInterval(minuterie); };
  }, [charger, disparu]);

  useEffect(() => { sortie.current?.scrollTo({ top: sortie.current.scrollHeight }); }, [journal.length]);

  const agir = async (action: string, argument?: string) => {
    setAlerte(null);
    setEnvoi(true);
    try {
      const r = await fetch(`/api/espace-client/serveurs/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, argument }) });
      if (!r.ok) {
        const d = (await r.json().catch(() => null)) as { erreur?: string; code?: string } | null;
        const texte = d?.erreur ?? "La demande a échoué.";
        if (d?.code === "licence") {
          // FiveM sans clé : message dans le terminal et fenêtre qui mène à Paramètres
          setLignesLocales((l) => [...l, { id: -Date.now(), ligne: `[checkpoint] ${texte}`, cree_le: new Date().toISOString() }]);
          setPopup(texte);
        } else setAlerte(texte);
      }
      await charger();
      return r.ok;
    } catch {
      setAlerte("Le site ne répond pas : vérifiez votre connexion.");
      return false;
    } finally {
      setEnvoi(false);
    }
  };

  const envoyerConsole = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = saisie.trim();
    if (!c) return;
    if (await agir("console", c)) setSaisie("");
  };

  if (disparu) {
    return (
      <div className="ec-carte">
        <h1>Serveur supprimé</h1>
        <p className="ec-muted">Ce serveur n&apos;existe plus ou a été supprimé.</p>
        <div className="btn-row"><a className="btn btn--primary" href="/espace-client/serveurs">Retour aux serveurs</a></div>
      </div>
    );
  }

  const st = LIBELLES[s.statut] ?? LIBELLES.erreur;
  const enAttente = commandes.filter((c) => c.statut === "en_attente");
  const occupe = envoi || enAttente.some((c) => c.action !== "console");
  const enLigne = s.statut === "en_ligne";
  const preparation = s.statut === "creation" || s.statut === "installation";
  const suppression = s.statut === "suppression" || enAttente.some((c) => c.action === "supprimer");
  const indexEtape = s.statut === "creation" ? 1 : s.statut === "installation" ? 2 : 3;

  return (
    <div className="pn">
      <header className="pn-tete">
        <div className="pn-titre">
          <a className="pn-fil" href="/espace-client/serveurs">Serveurs</a>
          <h1>{s.nom}</h1>
          <p className="ec-muted">{s.jeuNom} · {go(s.ram_mo)} Go de mémoire · {s.joueurs_max} joueurs · <span className="ec-mono">{s.adresse ?? "adresse : attribution en cours"}</span></p>
        </div>
        <div className="pn-alim">
          <span className={`ec-etat ec-etat--${st.classe}`}><span />{st.libelle}</span>
          <button className="btn btn--secondary pn-btn pn-btn--ok" type="button" onClick={() => agir("demarrer")} disabled={occupe || suppression || !["arrete", "erreur"].includes(s.statut)}>Démarrer</button>
          <button className="btn btn--secondary pn-btn" type="button" onClick={() => agir("redemarrer")} disabled={occupe || suppression || !enLigne}>Redémarrer</button>
          <button className="btn btn--secondary pn-btn pn-btn--ko" type="button" onClick={() => agir("arreter")} disabled={occupe || suppression || !["en_ligne", "demarrage"].includes(s.statut)}>Arrêter</button>
        </div>
      </header>

      {alerte && <p className="ec-note" role="alert">{alerte}</p>}
      {popup && (
        <div className="pn-popup" role="alertdialog" aria-labelledby="pn-popup-t">
          <b id="pn-popup-t">Clé de licence FiveM manquante</b>
          <p>{popup}</p>
          <div className="btn-row">
            <button className="btn btn--primary" type="button" onClick={() => { setOnglet("Paramètres"); setPopup(null); }}>Ouvrir Paramètres</button>
            <button className="btn btn--secondary" type="button" onClick={() => setPopup(null)}>Fermer</button>
          </div>
        </div>
      )}
      {s.licenceManquante && !popup && <p className="ec-note ec-note--ko" role="status">Ce serveur FiveM n&apos;a pas encore de clé de licence : il ne peut pas démarrer. <button type="button" className="fm-lien" onClick={() => setOnglet("Paramètres")}>Ajouter la clé dans Paramètres</button></p>}
      {hors && <p className="ec-note" role="status">Connexion au serveur perdue, nouvel essai toutes les 2 secondes…</p>}
      {enAttente.length > 0 && <p className="ec-note" role="status">{enAttente.map((c) => `${ACTIONS_LIB[c.action] ?? c.action} demandé`).join(", ")} : en attente du serveur d&apos;hébergement…</p>}

      {s.statut === "erreur" && (
        <div className="ec-carte" role="alert">
          <div className="ec-carte__tete"><h2>Le serveur a rencontré une erreur</h2></div>
          <p className="ec-mono">{s.message ?? "Aucun détail transmis."}</p>
          <p className="ec-muted">Essayez de le démarrer de nouveau ; si l&apos;erreur persiste, <a className="link" href="/espace-client/support">ouvrez un ticket</a> en citant l&apos;identifiant {s.id}.</p>
        </div>
      )}

      {preparation && (
        <div className="ec-carte" role="status" aria-live="polite">
          <div className="ec-carte__tete"><h2>Préparation de votre serveur</h2><span className="ec-muted">quelques minutes</span></div>
          <ol className="ec-liste">
            {ETAPES.map((e, i) => (
              <li key={e.cle}>
                <span><b>{e.libelle}</b>{i === indexEtape && s.message ? <small>{s.message}</small> : null}</span>
                <em className={i < indexEtape ? "ec-pastille ec-pastille--ok" : i === indexEtape ? "ec-pastille ec-pastille--attente" : "ec-pastille"}>{i < indexEtape ? "Fait" : i === indexEtape ? "En cours" : "À venir"}</em>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="pn-onglets" role="tablist" aria-label="Panel du serveur">
        {ONGLETS.filter((o) => s.jeu === "minecraft" || !SEULEMENT_MC.includes(o)).map((o) => (
          <button key={o} role="tab" type="button" aria-selected={onglet === o} className={onglet === o ? "is-actif" : undefined} onClick={() => setOnglet(o)}>{o}</button>
        ))}
      </div>

      {onglet === "Console" && (
        <div className="pn-console-grille" role="tabpanel">
          <div className="pn-terminal">
            <div className="pn-terminal__sortie" ref={sortie} aria-live="polite">
              {journal.length || lignesLocales.length ? [...journal, ...lignesLocales].map((l) => <div key={l.id} className="pn-l pn-l--info"><span>[{heure(l.cree_le)}]</span> {l.ligne}</div>)
                : <div className="pn-l pn-l--info">Aucune ligne de journal pour l&apos;instant.</div>}
            </div>
            <form className="pn-terminal__saisie" onSubmit={envoyerConsole}>
              <span aria-hidden="true">$</span>
              <input value={saisie} onChange={(e) => setSaisie(e.target.value)} maxLength={200} disabled={!enLigne || envoi} placeholder={enLigne ? "Tapez une commande du serveur puis Entrée" : "Le serveur doit être en ligne pour recevoir des commandes"} aria-label="Commande du serveur" autoComplete="off" spellCheck={false} />
            </form>
          </div>
          <div className="pn-stats">
            <div className="pn-stat"><span>Processeur</span><b>{s.cpu_pct != null ? `${Math.round(s.cpu_pct)} %` : "—"}</b><small>mesuré par l&apos;hébergeur</small><Courbe valeurs={cpu} max={Math.max(100, ...cpu)} unite="%" /></div>
            <div className="pn-stat"><span>Mémoire</span><b>{s.ram_utilisee_mo != null ? `${go(s.ram_utilisee_mo)} Go` : "—"}</b><small>sur {go(s.ram_mo)} Go</small><Courbe valeurs={ram} max={s.ram_mo} unite="Mo" /></div>
            <div className="pn-stat"><span>Joueurs</span><b>{s.joueurs ?? 0} / {s.joueurs_max}</b><small>{s.maj_le ? `mis à jour à ${heure(s.maj_le)}` : "pas encore de mesure"}</small></div>
          </div>
        </div>
      )}

      {onglet === "Réseau" && (
        <div className="ec-carte" role="tabpanel">
          <div className="ec-carte__tete"><h2>Réseau</h2></div>
          <ul className="ec-liste">
            <li><span><b>Adresse de connexion</b><small>À donner aux joueurs</small></span><span className="ec-mono">{s.adresse ?? "Attribution en cours"}</span></li>
            <li><span><b>Port</b><small>Attribué par l&apos;hébergeur</small></span><span className="ec-mono">{s.port ?? "—"}</span></li>
          </ul>
        </div>
      )}

      {onglet === "Paramètres" && (
        <div className="ec-grille" role="tabpanel">
          <section className="ec-carte">
            <div className="ec-carte__tete"><h2>Configuration</h2></div>
            <ul className="ec-liste">
              <li><span><b>Identifiant</b></span><span className="ec-mono">{s.id}</span></li>
              <li><span><b>Jeu</b></span><span>{s.jeuNom}</span></li>
              <li><span><b>Mémoire allouée</b></span><span>{s.ram_mo} Mo</span></li>
              <li><span><b>Joueurs maximum</b></span><span>{s.joueurs_max}</span></li>
              {s.commande && <li><span><b>Commande</b></span><span className="ec-mono">{s.commande}</span></li>}
              {Object.entries(s.configuration).filter(([k]) => k !== "palier").map(([k, v]) => <li key={k}><span><b>{k[0].toUpperCase() + k.slice(1)}</b></span><span>{v}</span></li>)}
              {s.jeu === "fivem" && <li><span><b>Clé de licence</b></span><span>{s.licenceManquante ? "Manquante" : "Enregistrée (masquée)"}</span></li>}
            </ul>
          </section>
          {s.jeu === "fivem" && <LicenceFiveM id={s.id} manquante={!!s.licenceManquante} />}
          <section className="ec-carte">
            <div className="ec-carte__tete"><h2>Supprimer le serveur</h2></div>
            <p className="ec-muted">Le conteneur et toutes ses données sont effacés définitivement. Cette action est irréversible.</p>
            {suppression ? <p className="ec-note" role="status">Suppression demandée : le serveur va disparaître de votre compte.</p> : !confirmer ? (
              <div className="btn-row"><button className="btn btn--secondary ec-danger" type="button" onClick={() => setConfirmer(true)}>Supprimer le serveur</button></div>
            ) : (
              <div className="ec-confirmer" role="alertdialog" aria-labelledby="sup-h">
                <p id="sup-h"><b>Supprimer « {s.nom} » ?</b> Les fichiers et les mondes seront perdus.</p>
                <div className="btn-row">
                  <button className="btn btn--primary ec-danger" type="button" disabled={envoi} onClick={async () => { if (await agir("supprimer")) setConfirmer(false); }}>Confirmer la suppression</button>
                  <button className="btn btn--secondary" type="button" onClick={() => setConfirmer(false)}>Annuler</button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {onglet === "Fichiers" && <Fichiers id={s.id} />}
      {onglet === "Sauvegardes" && <Sauvegardes id={s.id} />}
      {onglet === "Tâches" && <Taches id={s.id} />}
      {onglet === "Réglages" && <ReglagesJeu id={s.id} jeu={s.jeu} agir={agir} />}
      {onglet === "Extensions" && <Extensions id={s.id} />}
      {onglet === "Joueurs" && <Joueurs id={s.id} enLigne={enLigne} agir={agir} />}
    </div>
  );
}
