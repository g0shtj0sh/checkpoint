"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NBSP, dateHeure, pluriel, tailleOctets } from "@/lib/format";

// Onglets « outils » du panel : chaque action passe par /api/espace-client/serveurs/<id>/outils/<opération>,
// relayée par le site vers l'API interne du provisionneur. Rien n'est simulé : les fichiers, sauvegardes,
// réglages et extensions sont ceux du vrai serveur.

type Rep<T> = T & { erreur?: string };

function useOutil(id: string) {
  return useCallback(async <T,>(op: string, corps: object = {}): Promise<Rep<T>> => {
    try {
      const r = await fetch(`/api/espace-client/serveurs/${id}/outils/${op}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps),
      });
      const j = (await r.json().catch(() => ({}))) as Rep<T>;
      if (!r.ok && !j.erreur) j.erreur = "La demande a échoué.";
      return j;
    } catch {
      return { erreur: "Le site ne répond pas : vérifiez votre connexion." } as Rep<T>;
    }
  }, [id]);
}

const taille = tailleOctets;
const date = (s: number | string) => dateHeure(typeof s === "number" ? new Date(s * 1000) : s);
const joindre = (d: string, n: string) => (d === "/" ? "" : d) + "/" + n;

// Petites icônes du même trait que le reste de l'espace client (à la place des emojis)
const ICONES_FM = {
  dossier: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  fichier: "M6 2h9l5 5v15H6zM14 2v6h6",
  extension: "M10 4a2 2 0 1 1 4 0v1h4v4h-1a2 2 0 1 0 0 4h1v4h-4v-1a2 2 0 1 0-4 0v1H6v-4h1a2 2 0 1 0 0-4H6V5h4z",
};
function Ico({ nom }: { nom: keyof typeof ICONES_FM }) {
  return <svg className="fm-ico" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONES_FM[nom]} /></svg>;
}

function Message({ m }: { m: { ok?: string; ko?: string } }) {
  if (m.ko) return <p className="ec-note ec-note--ko" role="alert">{m.ko}</p>;
  if (m.ok) return <p className="ec-note ec-note--ok" role="status">{m.ok}</p>;
  return null;
}

// ------------------------------------------------------------------ fichiers
type Element = { nom: string; dossier: boolean; lien: boolean; taille: number; modifie: number };

export function Fichiers({ id }: { id: string }) {
  const appel = useOutil(id);
  const [dossier, setDossier] = useState("/");
  const [elements, setElements] = useState<Element[] | null>(null);
  const [choix, setChoix] = useState<Set<string>>(new Set());
  const [edition, setEdition] = useState<{ chemin: string; contenu: string; origine: string } | null>(null);
  const [m, setM] = useState<{ ok?: string; ko?: string }>({});
  const [occupe, setOccupe] = useState(false);
  const [saisie, setSaisie] = useState<{ mode: "fichier" | "dossier" | "renommer"; valeur: string; ancien?: string } | null>(null);
  const [confSupp, setConfSupp] = useState(false);
  const [confQuitter, setConfQuitter] = useState(false);
  const envoi = useRef<HTMLInputElement>(null);

  const charger = useCallback(async (d: string) => {
    const r = await appel<{ chemin: string; elements: Element[] }>("fichiers/liste", { chemin: d });
    if (r.erreur) { setM({ ko: r.erreur }); return; }
    setDossier(r.chemin); setElements(r.elements); setChoix(new Set());
  }, [appel]);

  useEffect(() => { const t = setTimeout(() => charger("/"), 0); return () => clearTimeout(t); }, [charger]);

  const faire = async (op: string, corps: object, ok: string) => {
    setOccupe(true); setM({});
    const r = await appel(op, corps);
    setOccupe(false);
    if (r.erreur) { setM({ ko: r.erreur }); return false; }
    setM({ ok }); await charger(dossier); return true;
  };

  const ouvrir = async (e: Element) => {
    const c = joindre(dossier, e.nom);
    if (e.dossier) return charger(c);
    const r = await appel<{ contenu: string }>("fichiers/lire", { chemin: c });
    if (r.erreur) { setM({ ko: r.erreur }); return; }
    setM({}); setEdition({ chemin: c, contenu: r.contenu, origine: r.contenu });
  };

  const televerser = async (fs: FileList | null) => {
    if (!fs?.length) return;
    setOccupe(true); setM({});
    for (const f of Array.from(fs)) {
      if (f.size > 50 * 1048576) { setM({ ko: `${f.name} dépasse 50${NBSP}Mo.` }); continue; }
      const b64 = await new Promise<string>((ok) => { const l = new FileReader(); l.onload = () => ok(String(l.result).split(",")[1] ?? ""); l.readAsDataURL(f); });
      const r = await appel("fichiers/televerser", { chemin: joindre(dossier, f.name), base64: b64 });
      if (r.erreur) { setM({ ko: `${f.name} : ${r.erreur}` }); setOccupe(false); return; }
    }
    setOccupe(false); setM({ ok: `${pluriel(fs.length, "fichier")} ${fs.length >= 2 ? "envoyés" : "envoyé"}.` }); charger(dossier);
  };

  if (edition) {
    const modifie = edition.contenu !== edition.origine;
    return (
      <div className="ec-carte" role="tabpanel">
        <div className="ec-carte__tete"><h2 className="ec-mono">{edition.chemin}</h2>{modifie && <em className="ec-pastille ec-pastille--attente">Non enregistré</em>}</div>
        <textarea className="fm-editeur" value={edition.contenu} spellCheck={false} aria-label={`Contenu de ${edition.chemin}`}
          onChange={(e) => setEdition({ ...edition, contenu: e.target.value })}
          onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); (document.getElementById("fm-enreg") as HTMLButtonElement)?.click(); } }} />
        <Message m={m} />
        {confQuitter && (
          <div className="ec-confirmer" role="alertdialog" aria-labelledby="fm-quit-h">
            <p id="fm-quit-h"><b>Quitter sans enregistrer ?</b> Vos modifications seront perdues.</p>
            <div className="btn-row">
              <button className="btn btn--primary ec-danger--plein" type="button" onClick={() => { setEdition(null); setM({}); setConfQuitter(false); }}>Quitter sans enregistrer</button>
              <button className="btn btn--secondary" type="button" onClick={() => setConfQuitter(false)}>Continuer à modifier</button>
            </div>
          </div>
        )}
        <div className="btn-row">
          <button id="fm-enreg" className="btn btn--primary" type="button" disabled={occupe || !modifie} onClick={async () => {
            setOccupe(true); const r = await appel("fichiers/ecrire", { chemin: edition.chemin, contenu: edition.contenu }); setOccupe(false);
            if (r.erreur) setM({ ko: r.erreur }); else { setM({ ok: "Fichier enregistré. Redémarrez le serveur si c'est un fichier de configuration." }); setEdition({ ...edition, origine: edition.contenu }); }
          }}>Enregistrer</button>
          <button className="btn btn--secondary" type="button" onClick={() => { if (modifie) setConfQuitter(true); else { setEdition(null); setM({}); } }}>Fermer</button>
        </div>
      </div>
    );
  }

  const parts = dossier.split("/").filter(Boolean);
  const choisis = Array.from(choix).map((n) => joindre(dossier, n));
  return (
    <div className="ec-carte" role="tabpanel">
      <div className="ec-carte__tete">
        <nav className="fm-fil" aria-label="Dossier courant">
          <button type="button" onClick={() => charger("/")}>serveur</button>
          {parts.map((p, i) => <span key={i}>/<button type="button" onClick={() => charger("/" + parts.slice(0, i + 1).join("/"))}>{p}</button></span>)}
        </nav>
        <div className="btn-row">
          <button className="btn btn--secondary btn--petit" type="button" disabled={occupe} onClick={() => setSaisie({ mode: "fichier", valeur: "" })}>Nouveau fichier</button>
          <button className="btn btn--secondary btn--petit" type="button" disabled={occupe} onClick={() => setSaisie({ mode: "dossier", valeur: "" })}>Nouveau dossier</button>
          <button className="btn btn--primary btn--petit" type="button" disabled={occupe} onClick={() => envoi.current?.click()}>Téléverser</button>
          <input ref={envoi} type="file" multiple hidden onChange={(e) => { televerser(e.target.files); e.target.value = ""; }} />
        </div>
      </div>
      {saisie && (
        <form className="fm-ligne" onSubmit={async (e) => {
          e.preventDefault();
          const n = saisie.valeur.trim();
          if (!n) return;
          let ok = true;
          if (saisie.mode === "fichier") ok = await faire("fichiers/ecrire", { chemin: joindre(dossier, n), contenu: "" }, "Fichier créé.");
          else if (saisie.mode === "dossier") ok = await faire("fichiers/dossier", { chemin: joindre(dossier, n) }, "Dossier créé.");
          else if (n !== saisie.ancien) ok = await faire("fichiers/renommer", { de: joindre(dossier, saisie.ancien!), vers: joindre(dossier, n) }, "Renommé.");
          if (ok) setSaisie(null);
        }}>
          <input autoFocus value={saisie.valeur} onChange={(e) => setSaisie({ ...saisie, valeur: e.target.value })} maxLength={120}
            aria-label={saisie.mode === "renommer" ? "Nouveau nom" : saisie.mode === "dossier" ? "Nom du nouveau dossier" : "Nom du nouveau fichier"}
            placeholder={saisie.mode === "renommer" ? "Nouveau nom" : saisie.mode === "dossier" ? "Nom du nouveau dossier" : "Nom du nouveau fichier, par exemple : notes.txt"} />
          <button className="btn btn--primary btn--petit" type="submit" disabled={occupe || !saisie.valeur.trim()}>{saisie.mode === "renommer" ? "Renommer" : "Créer"}</button>
          <button className="btn btn--secondary btn--petit" type="button" onClick={() => setSaisie(null)}>Annuler</button>
        </form>
      )}
      {choix.size > 0 && (
        <>
          <div className="fm-actions" role="toolbar" aria-label="Actions sur la sélection">
            <span>{pluriel(choix.size, "élément sélectionné", "éléments sélectionnés")}</span>
            {choix.size === 1 && <button type="button" className="btn btn--secondary btn--petit" onClick={() => { const a = Array.from(choix)[0]; setSaisie({ mode: "renommer", valeur: a, ancien: a }); }}>Renommer</button>}
            <button type="button" className="btn btn--secondary btn--petit" onClick={() => faire("fichiers/archiver", { dossier, chemins: choisis }, "Archive créée.")}>Compresser</button>
            <button type="button" className="btn btn--secondary btn--petit ec-danger" onClick={() => setConfSupp(true)}>Supprimer</button>
          </div>
          {confSupp && (
            <div className="ec-confirmer" role="alertdialog" aria-labelledby="fm-supp-h">
              <p id="fm-supp-h"><b>Supprimer {pluriel(choix.size, "élément")} ?</b> La suppression est définitive.</p>
              <div className="btn-row">
                <button className="btn btn--primary btn--petit ec-danger--plein" type="button" onClick={() => { setConfSupp(false); faire("fichiers/supprimer", { chemins: choisis }, "Supprimé."); }}>Confirmer la suppression</button>
                <button className="btn btn--secondary btn--petit" type="button" onClick={() => setConfSupp(false)}>Annuler</button>
              </div>
            </div>
          )}
        </>
      )}
      <Message m={m} />
      {!elements ? <p className="ec-muted" role="status">Chargement…</p> : (
        <div className="fm-table-zone">
          <table className="fm-table">
            <thead><tr><th aria-label="Sélection" /><th>Nom</th><th>Taille</th><th>Modifié</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {dossier !== "/" && <tr><td /><td colSpan={4}><button type="button" className="fm-nom" onClick={() => charger(dossier.split("/").slice(0, -1).join("/") || "/")}><Ico nom="dossier" />Dossier parent</button></td></tr>}
              {elements.map((e) => (
                <tr key={e.nom} className={choix.has(e.nom) ? "is-choisi" : undefined}>
                  <td><input type="checkbox" aria-label={`Sélectionner ${e.nom}`} checked={choix.has(e.nom)} onChange={() => { setConfSupp(false); setChoix((c) => { const n = new Set(c); if (n.has(e.nom)) n.delete(e.nom); else n.add(e.nom); return n; }); }} /></td>
                  <td><button type="button" className="fm-nom" onClick={() => ouvrir(e)}><Ico nom={e.dossier ? "dossier" : "fichier"} />{e.nom}</button></td>
                  <td>{e.dossier ? "—" : taille(e.taille)}</td>
                  <td>{date(e.modifie)}</td>
                  <td className="fm-droite">
                    {!e.dossier && /\.(zip|tar|tar\.gz|tgz)$/.test(e.nom) && <button type="button" className="fm-lien" onClick={() => faire("fichiers/extraire", { chemin: joindre(dossier, e.nom) }, "Archive extraite.")}>Extraire</button>}
                    {!e.dossier && <a className="fm-lien" href={`/api/espace-client/serveurs/${id}/outils/fichiers/telecharger?chemin=${encodeURIComponent(joindre(dossier, e.nom))}`}>Télécharger</a>}
                  </td>
                </tr>
              ))}
              {!elements.length && <tr><td /><td colSpan={4} className="ec-muted">Dossier vide.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ sauvegardes
type Sauvegarde = { id: string; nom: string; taille: number; cree: number; duree?: number; en_cours?: boolean };

export function Sauvegardes({ id }: { id: string }) {
  const appel = useOutil(id);
  const [liste, setListe] = useState<{ sauvegardes: Sauvegarde[]; maximum: number; operation: string | null } | null>(null);
  const [nom, setNom] = useState("");
  const [m, setM] = useState<{ ok?: string; ko?: string }>({});
  const [confirmer, setConfirmer] = useState<{ id: string; type: "restaurer" | "supprimer" } | null>(null);

  const charger = useCallback(async () => {
    const r = await appel<{ sauvegardes: Sauvegarde[]; maximum: number; operation: string | null }>("sauvegardes/liste");
    if (r.erreur) setM({ ko: r.erreur }); else setListe(r);
  }, [appel]);
  useEffect(() => { const t = setTimeout(charger, 0); const i = setInterval(charger, 4000); return () => { clearTimeout(t); clearInterval(i); }; }, [charger]);

  const faire = async (op: string, corps: object, ok: string) => {
    setM({}); const r = await appel(op, corps);
    if (r.erreur) setM({ ko: r.erreur }); else { setM({ ok }); charger(); }
  };
  const enCours = !!liste?.operation;

  return (
    <div className="ec-carte" role="tabpanel">
      <div className="ec-carte__tete"><h2>Sauvegardes</h2><span className="ec-muted">{liste ? `${liste.sauvegardes.filter((s) => !s.en_cours).length} / ${liste.maximum}` : ""}</span></div>
      <p className="ec-muted">Une sauvegarde copie tout le dossier du serveur. Pour Minecraft, l&apos;écriture du monde est suspendue pendant la copie, sans arrêter le serveur. Au-delà de {liste?.maximum ?? 5}, la plus ancienne est effacée.</p>
      <form className="fm-ligne" onSubmit={(e) => { e.preventDefault(); faire("sauvegardes/creer", { nom }, "Sauvegarde lancée."); setNom(""); }}>
        <input value={nom} onChange={(e) => setNom(e.target.value)} maxLength={60} placeholder="Nom (facultatif), par exemple : avant la mise à jour" aria-label="Nom de la sauvegarde" />
        <button className="btn btn--primary" type="submit" disabled={enCours}>{liste?.operation === "sauvegarde" ? "Sauvegarde en cours…" : liste?.operation === "restauration" ? "Restauration en cours…" : "Créer une sauvegarde"}</button>
      </form>
      <Message m={m} />
      {!liste ? <p className="ec-muted" role="status">Chargement…</p> : !liste.sauvegardes.length ? <p className="ec-muted">Aucune sauvegarde pour l&apos;instant.</p> : (
        <ul className="ec-liste">
          {liste.sauvegardes.map((s) => (
            <li key={s.id}>
              <span><b>{s.nom}</b><small>{date(s.cree)} · {taille(s.taille)}{s.duree != null ? ` · ${s.duree} s` : ""}</small></span>
              <span>
                {s.en_cours ? <em className="ec-pastille ec-pastille--attente">En cours</em> : confirmer?.id === s.id ? (
                  <>
                    <small className="ec-note">{confirmer.type === "restaurer" ? "Remplacer les fichiers du serveur par cette sauvegarde ?" : "Supprimer cette sauvegarde ?"}</small>
                    <button className="btn btn--primary btn--petit ec-danger--plein" type="button" onClick={() => {
                      const type = confirmer.type;
                      setConfirmer(null);
                      if (type === "restaurer") faire("sauvegardes/restaurer", { id: s.id }, "Restauration lancée : le serveur s'arrête, les fichiers sont remplacés, puis il redémarre.");
                      else faire("sauvegardes/supprimer", { id: s.id }, "Sauvegarde supprimée.");
                    }}>Confirmer</button>
                    <button className="btn btn--secondary btn--petit" type="button" onClick={() => setConfirmer(null)}>Annuler</button>
                  </>
                ) : (
                  <>
                    <a className="fm-lien" href={`/api/espace-client/serveurs/${id}/outils/sauvegardes/telecharger?id=${s.id}`}>Télécharger</a>
                    <button className="btn btn--secondary btn--petit" type="button" disabled={enCours} onClick={() => setConfirmer({ id: s.id, type: "restaurer" })}>Restaurer</button>
                    <button className="fm-lien ec-danger" type="button" onClick={() => setConfirmer({ id: s.id, type: "supprimer" })}>Supprimer</button>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ tâches planifiées
type Tache = { id: number; nom: string; action: string; argument: string | null; frequence: string; minute: number; heure: number; jour: number; actif: boolean; derniere: string | null; resultat: string | null };
const JOURS = ["", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const deux = (n: number) => String(n).padStart(2, "0");
const quand = (t: Tache) => t.frequence === "horaire" ? `toutes les heures à :${deux(t.minute)}` : t.frequence === "quotidien" ? `chaque jour à ${deux(t.heure)}:${deux(t.minute)}` : `chaque ${JOURS[t.jour]} à ${deux(t.heure)}:${deux(t.minute)}`;

export function Taches({ id }: { id: string }) {
  const appel = useOutil(id);
  const [taches, setTaches] = useState<Tache[] | null>(null);
  const [f, setF] = useState({ action: "redemarrer", argument: "", frequence: "quotidien", heure: 5, minute: 0, jour: 1, nom: "" });
  const [m, setM] = useState<{ ok?: string; ko?: string }>({});
  const charger = useCallback(async () => { const r = await appel<{ taches: Tache[] }>("taches/liste"); if (r.erreur) setM({ ko: r.erreur }); else setTaches(r.taches); }, [appel]);
  useEffect(() => { const t = setTimeout(charger, 0); return () => clearTimeout(t); }, [charger]);
  const faire = async (op: string, corps: object, ok: string) => { setM({}); const r = await appel(op, corps); if (r.erreur) setM({ ko: r.erreur }); else { setM({ ok }); charger(); } };

  return (
    <div className="ec-grille" role="tabpanel">
      <section className="ec-carte">
        <div className="ec-carte__tete"><h2>Tâches planifiées</h2></div>
        {!taches ? <p className="ec-muted">Chargement…</p> : !taches.length ? <p className="ec-muted">Aucune tâche. Exemple : un redémarrage chaque nuit à 5 h et une sauvegarde chaque dimanche.</p> : (
          <ul className="ec-liste">
            {taches.map((t) => (
              <li key={t.id}>
                <span><b>{t.nom}</b><small>{t.action === "console" ? `Commande « ${t.argument} »` : t.action === "sauvegarde" ? "Sauvegarde" : "Redémarrage"} · {quand(t)}{t.derniere ? ` · dernière : ${date(t.derniere)} (${t.resultat})` : ""}</small></span>
                <span>
                  <button className="btn btn--secondary btn--petit" type="button" onClick={() => faire("taches/modifier", { id: t.id }, t.actif ? "Tâche suspendue." : "Tâche réactivée.")}>{t.actif ? "Suspendre" : "Réactiver"}</button>
                  <button className="fm-lien ec-danger" type="button" onClick={() => faire("taches/modifier", { id: t.id, supprimer: true }, "Tâche supprimée.")}>Supprimer</button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <Message m={m} />
      </section>
      <form className="ec-carte fm-formulaire" onSubmit={(e) => { e.preventDefault(); faire("taches/creer", f, "Tâche ajoutée."); }}>
        <div className="ec-carte__tete"><h2>Nouvelle tâche</h2></div>
        <label>Action<select value={f.action} onChange={(e) => setF({ ...f, action: e.target.value })}><option value="redemarrer">Redémarrer le serveur</option><option value="sauvegarde">Créer une sauvegarde</option><option value="console">Envoyer une commande</option></select></label>
        {f.action === "console" && <label>Commande<input value={f.argument} onChange={(e) => setF({ ...f, argument: e.target.value })} maxLength={200} placeholder="say Redémarrage dans 5 minutes" required /></label>}
        <label>Fréquence<select value={f.frequence} onChange={(e) => setF({ ...f, frequence: e.target.value })}><option value="horaire">Toutes les heures</option><option value="quotidien">Chaque jour</option><option value="hebdomadaire">Chaque semaine</option></select></label>
        {f.frequence === "hebdomadaire" && <label>Jour<select value={f.jour} onChange={(e) => setF({ ...f, jour: +e.target.value })}>{JOURS.slice(1).map((j, i) => <option key={j} value={i + 1}>{j}</option>)}</select></label>}
        <div className="fm-ligne">
          {f.frequence !== "horaire" && <label>Heure<input type="number" min={0} max={23} value={f.heure} onChange={(e) => setF({ ...f, heure: +e.target.value })} /></label>}
          <label>Minute<input type="number" min={0} max={59} value={f.minute} onChange={(e) => setF({ ...f, minute: +e.target.value })} /></label>
        </div>
        <label>Nom (facultatif)<input value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} maxLength={60} /></label>
        <p className="ec-note">Heure de Paris. Une commande ou un redémarrage n&apos;est envoyé que si le serveur est en ligne.</p>
        <div className="btn-row"><button className="btn btn--primary" type="submit">Ajouter la tâche</button></div>
      </form>
    </div>
  );
}

// ------------------------------------------------------------------ réglages du jeu
type Schema = Record<string, [string, ...unknown[]]>;
const LIBELLES_REGLAGES: Record<string, string> = {
  motd: "Message d'accueil (MOTD)", difficulty: "Difficulté", gamemode: "Mode de jeu", pvp: "Combat entre joueurs (PvP)",
  hardcore: "Mode hardcore", "white-list": "Liste blanche", "enforce-whitelist": "Expulser les joueurs hors liste blanche",
  "online-mode": "Comptes Minecraft vérifiés (Microsoft)", "allow-flight": "Vol autorisé", "spawn-monsters": "Monstres", "spawn-animals": "Animaux",
  "allow-nether": "Nether", "generate-structures": "Structures (villages…)", "view-distance": "Distance d'affichage (tronçons)",
  "simulation-distance": "Distance de simulation", "spawn-protection": "Protection du point d'apparition (blocs)", "level-seed": "Graine du monde",
  "level-type": "Type de monde", "max-world-size": "Taille maximale du monde", "player-idle-timeout": "Expulsion après inactivité (min, 0 = jamais)",
  gamemode_gmod: "Mode de jeu", defaultmap: "Carte de départ", wscollectionid: "Collection du Workshop", maxplayers: "Joueurs maximum", tickrate: "Tickrate",
  servername: "Nom du serveur", map: "Carte", perspective: "Vue",
  sv_hostname: "Nom dans la liste des serveurs", sv_projectName: "Nom du projet", sv_projectDesc: "Description du projet",
  tags: "Mots-clés (séparés par des virgules)", locale: "Langue du serveur", sv_maxclients: "Joueurs maximum",
  onesync: "OneSync (synchronisation serveur)", sv_enforceGameBuild: "Version de GTA V imposée (build)",
  sv_scriptHookAllowed: "Autoriser les menus ScriptHook", sv_endpointprivacy: "Masquer l'adresse IP des joueurs",
};

export function ReglagesJeu({ id, jeu, agir }: { id: string; jeu: string; agir: (a: string) => Promise<boolean> }) {
  const appel = useOutil(id);
  const [d, setD] = useState<{ valeurs: Record<string, string>; schema: Schema; fichier?: string } | null>(null);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [m, setM] = useState<{ ok?: string; ko?: string }>({});
  const [ws, setWs] = useState<string | null>(null);
  const [versions, setVersions] = useState<{ actuelle: string | null; logiciel: string; logiciels: string[]; versions: string[]; derniere: string; familles?: Record<string, string> } | null>(null);
  const [cible, setCible] = useState({ logiciel: "PAPER", version: "LATEST" });
  const [confVersion, setConfVersion] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      const r = await appel<{ valeurs: Record<string, string>; schema: Schema; fichier?: string }>("reglages/lire");
      if (r.erreur) { setM({ ko: r.erreur }); return; }
      setD(r); setVals(r.valeurs);
      if (jeu === "minecraft") {
        const v = await appel<{ actuelle: string | null; logiciel: string; logiciels: string[]; versions: string[]; derniere: string; familles?: Record<string, string> }>("minecraft/versions");
        if (!v.erreur) { setVersions(v); setCible({ logiciel: v.logiciel, version: v.actuelle ?? "LATEST" }); }
      }
    }, 0);
    return () => clearTimeout(t);
  }, [appel, jeu]);

  // même règle que le provisionneur (mc_changer) : autre famille de logiciel ou version plus ancienne = nouveau monde
  const num = (v: string) => (v.match(/\d+/g) ?? []).map(Number);
  const plusAncienne = (a: string, b: string) => { const x = num(a), y = num(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) < (y[i] ?? 0); } return false; };
  const nouveauMonde = versions ? [
    versions.familles && versions.familles[versions.logiciel] !== versions.familles[cible.logiciel] ? `${versions.logiciel} et ${cible.logiciel} n'enregistrent pas le monde de la même façon` : null,
    versions.actuelle && plusAncienne(cible.version === "LATEST" ? versions.derniere : cible.version, versions.actuelle) ? `un monde ouvert en ${versions.actuelle} ne peut pas revenir en arrière` : null,
  ].filter(Boolean) as string[] : [];
  if (!d) return <div className="ec-carte" role="tabpanel"><Message m={m} />{!m.ko && <p className="ec-muted">Chargement des réglages…</p>}</div>;
  const champs = Object.entries(d.schema);
  return (
    <div className="ec-grille" role="tabpanel">
      <form className="ec-carte fm-formulaire" onSubmit={async (e) => {
        e.preventDefault(); setM({});
        const r = await appel("reglages/ecrire", { valeurs: vals });
        setM(r.erreur ? { ko: r.erreur } : { ok: "Réglages enregistrés. Redémarrez le serveur pour les appliquer." });
      }}>
        <div className="ec-carte__tete"><h2>Réglages du jeu</h2></div>
        {!champs.length ? <p className="ec-muted">Ce jeu se règle par ses fichiers ({d.fichier}) : ouvrez l&apos;onglet Fichiers.</p> : champs.map(([k, def]) => {
          const lib = LIBELLES_REGLAGES[jeu === "garrys-mod" && k === "gamemode" ? "gamemode_gmod" : k] ?? k;
          const v = vals[k] ?? "";
          if (def[0] === "bool") return <label key={k} className="fm-case"><input type="checkbox" checked={v === "true"} onChange={(e) => setVals({ ...vals, [k]: e.target.checked ? "true" : "false" })} /> {lib}</label>;
          if (def[0] === "choix") return <label key={k}>{lib}<select value={v} onChange={(e) => setVals({ ...vals, [k]: e.target.value })}>{!v && !(def[1] as string[]).includes("") && <option value="">—</option>}{(def[1] as string[]).map((o) => <option key={o} value={o}>{o || "Non imposée (la plus récente)"}</option>)}</select></label>;
          if (def[0] === "entier") return <label key={k}>{lib}<input type="number" min={def[1] as number} max={def[2] as number} value={v} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} /></label>;
          return (
            <label key={k}>{lib}
              <input value={v} maxLength={def[1] as number} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} />
              {k === "wscollectionid" && v && <button type="button" className="fm-lien" onClick={async () => { const r = await appel<{ elements: number }>("workshop/collection", { id: v }); setWs(r.erreur ?? `Collection trouvée : ${r.elements} addons, téléchargés au prochain démarrage.`); }}>Vérifier la collection</button>}
              {k === "wscollectionid" && ws && <small>{ws}</small>}
            </label>
          );
        })}
        <Message m={m} />
        {champs.length > 0 && <div className="btn-row"><button className="btn btn--primary" type="submit">Enregistrer</button><button className="btn btn--secondary" type="button" onClick={() => agir("redemarrer")}>Redémarrer maintenant</button></div>}
      </form>
      {versions && (
        <section className="ec-carte fm-formulaire">
          <div className="ec-carte__tete"><h2>Logiciel et version</h2></div>
          <p className="ec-muted">Actuellement : <b>{versions.logiciel} {versions.actuelle ?? "dernière version"}</b>. Le changement recrée le serveur avec les mêmes fichiers et le même port. Entre Paper et Purpur, ou entre Vanilla et Fabric, le monde est gardé ; pour passer de l&apos;un à l&apos;autre de ces groupes, ou revenir à une version plus ancienne, un nouveau monde est créé et l&apos;ancien est rangé dans le dossier <code>anciens-mondes</code>.</p>
          <label>Logiciel<select value={cible.logiciel} onChange={(e) => setCible({ ...cible, logiciel: e.target.value })}>{versions.logiciels.map((l) => <option key={l} value={l}>{{ PAPER: "Paper (extensions Bukkit/Paper)", PURPUR: "Purpur (Paper + options)", VANILLA: "Vanilla (officiel)", FABRIC: "Fabric (mods)" }[l] ?? l}</option>)}</select></label>
          <label>Version<select value={cible.version} onChange={(e) => setCible({ ...cible, version: e.target.value })}><option value="LATEST">Dernière ({versions.derniere})</option>{versions.versions.map((v) => <option key={v}>{v}</option>)}</select></label>
          {confVersion ? (
            <div className="ec-confirmer" role="alertdialog" aria-labelledby="mc-ver-h">
              <p id="mc-ver-h"><b>Passer à {cible.logiciel} {cible.version} ?</b> Le serveur va redémarrer.</p>
              {nouveauMonde.length > 0 && <p className="ec-alerte"><b>Nouveau monde :</b> {nouveauMonde.join(" ; ")}. Le monde actuel ne sera pas supprimé : il sera rangé dans <code>anciens-mondes</code> (onglet Fichiers).</p>}
              <div className="btn-row">
                <button className="btn btn--primary" type="button" onClick={async () => {
                  setConfVersion(false);
                  const r = await appel<{ archive?: string | null }>("minecraft/changer", cible); setM(r.erreur ? { ko: r.erreur } : { ok: r.archive ? `Changement lancé avec un nouveau monde ; l'ancien est dans ${r.archive}. Suivez la réinstallation dans la console.` : "Changement lancé : suivez la réinstallation dans la console." });
                }}>Confirmer le changement</button>
                <button className="btn btn--secondary" type="button" onClick={() => setConfVersion(false)}>Annuler</button>
              </div>
            </div>
          ) : <div className="btn-row"><button className="btn btn--primary" type="button" onClick={() => setConfVersion(true)}>Appliquer</button></div>}
        </section>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ FiveM : clé de licence
export function LicenceFiveM({ id, manquante }: { id: string; manquante: boolean }) {
  const appel = useOutil(id);
  const [cle, setCle] = useState("");
  const [m, setM] = useState<{ ok?: string; ko?: string }>({});
  return (
    <form className="ec-carte fm-formulaire" onSubmit={async (e) => {
      e.preventDefault(); setM({});
      const r = await appel("fivem/licence", { licence: cle });
      if (r.erreur) setM({ ko: r.erreur }); else { setCle(""); setM({ ok: "Clé enregistrée : le serveur est créé ou recréé avec ses fichiers, suivez la console." }); }
    }}>
      <div className="ec-carte__tete"><h2>Clé de licence Cfx.re</h2></div>
      <p className="ec-muted">{manquante ? "Aucune clé enregistrée : le serveur ne peut pas démarrer. " : "Une clé est enregistrée. "}Clé gratuite sur portal.cfx.re (Server Registration Keys). Elle n&apos;est jamais réaffichée ; l&apos;enregistrer démarre le serveur sans toucher à ses fichiers.</p>
      <label>{manquante ? "Clé de licence" : "Nouvelle clé"}<input type="password" autoComplete="off" value={cle} placeholder="cfxk_…" onChange={(e) => setCle(e.target.value)} /></label>
      <Message m={m} />
      <div className="btn-row"><button className="btn btn--primary" type="submit" disabled={!cle.trim()}>{manquante ? "Enregistrer la clé" : "Remplacer la clé"}</button></div>
    </form>
  );
}

// ------------------------------------------------------------------ Minecraft : extensions (Modrinth)
type Resultat = { id: string; slug: string; titre: string; description: string; telechargements: number; icone: string | null; auteur: string };

export function Extensions({ id }: { id: string }) {
  const appel = useOutil(id);
  const [installees, setInstallees] = useState<{ fichier: string; actif: boolean; taille: number }[]>([]);
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ version: string | null; resultats: Resultat[] } | null>(null);
  const [m, setM] = useState<{ ok?: string; ko?: string }>({});
  const [pose, setPose] = useState<string | null>(null);
  const [supp, setSupp] = useState<string | null>(null);

  const chargerInstallees = useCallback(async () => { const r = await appel<{ extensions: { fichier: string; actif: boolean; taille: number }[] }>("minecraft/extensions"); if (!r.erreur) setInstallees(r.extensions); }, [appel]);
  const chercher = useCallback(async (texte: string) => { const r = await appel<{ version: string | null; resultats: Resultat[] }>("minecraft/recherche", { q: texte }); if (r.erreur) setM({ ko: r.erreur }); else setRes(r); }, [appel]);
  useEffect(() => { const t = setTimeout(() => { chargerInstallees(); chercher(""); }, 0); return () => clearTimeout(t); }, [chargerInstallees, chercher]);

  return (
    <div className="ec-grille" role="tabpanel">
      <section className="ec-carte ec-carte--large">
        <div className="ec-carte__tete"><h2>Ajouter une extension</h2><span className="ec-muted">catalogue Modrinth{res?.version ? ` · compatibles Minecraft ${res.version}` : ""}</span></div>
        <form className="fm-ligne" onSubmit={(e) => { e.preventDefault(); chercher(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher : LuckPerms, EssentialsX, WorldEdit…" aria-label="Rechercher une extension" />
          <button className="btn btn--primary" type="submit">Rechercher</button>
        </form>
        <Message m={m} />
        {!res ? <p className="ec-muted">Chargement…</p> : (
          <ul className="fm-grille-ext">
            {res.resultats.map((r) => (
              <li key={r.id}>
                {r.icone ? <img src={r.icone} alt="" width={40} height={40} loading="lazy" /> : <span className="fm-icone"><Ico nom="extension" /></span>}
                <span><b>{r.titre}</b><small>{r.description}</small><small>{r.auteur} · {r.telechargements.toLocaleString("fr-FR")}{NBSP}téléchargement{r.telechargements >= 2 ? "s" : ""}</small></span>
                <button className="btn btn--secondary btn--petit" type="button" disabled={pose === r.id} onClick={async () => {
                  setPose(r.id); setM({});
                  const x = await appel<{ fichier: string; version: string }>("minecraft/installer", { id: r.id });
                  setPose(null);
                  setM(x.erreur ? { ko: `${r.titre} : ${x.erreur}` } : { ok: `${r.titre} ${x.version} installé. Redémarrez le serveur pour le charger.` });
                  chargerInstallees();
                }}>{pose === r.id ? "Installation…" : "Installer"}</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="ec-carte ec-carte--large">
        <div className="ec-carte__tete"><h2>Extensions installées</h2><span className="ec-muted">dossier plugins/</span></div>
        {!installees.length ? <p className="ec-muted">Aucune extension.</p> : (
          <ul className="ec-liste">
            {installees.map((x) => (
              <li key={x.fichier}>
                <span><b>{x.fichier.replace(/\.desactive$/, "")}</b><small>{taille(x.taille)} · {x.actif ? "active" : "désactivée"}</small></span>
                <span>
                  <button className="btn btn--secondary btn--petit" type="button" onClick={async () => { await appel("minecraft/basculer", { fichier: x.fichier }); chargerInstallees(); setM({ ok: "Modifié : redémarrez pour l'appliquer." }); }}>{x.actif ? "Désactiver" : "Activer"}</button>
                  {supp === x.fichier ? (
                    <>
                      <small className="ec-note">Supprimer cette extension ?</small>
                      <button className="btn btn--primary btn--petit ec-danger--plein" type="button" onClick={async () => { setSupp(null); await appel("minecraft/basculer", { fichier: x.fichier, supprimer: true }); chargerInstallees(); }}>Confirmer</button>
                      <button className="btn btn--secondary btn--petit" type="button" onClick={() => setSupp(null)}>Annuler</button>
                    </>
                  ) : <button className="fm-lien ec-danger" type="button" onClick={() => setSupp(x.fichier)}>Supprimer</button>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

// ------------------------------------------------------------------ Minecraft : joueurs
function Liste({ titre, noms, retirer }: { titre: string; noms: string[]; retirer: (n: string) => void }) {
  return (
    <section className="ec-carte">
      <div className="ec-carte__tete"><h2>{titre}</h2><span className="ec-muted">{noms.length}</span></div>
      {!noms.length ? <p className="ec-muted">Personne.</p> : <ul className="ec-liste">{noms.map((n) => <li key={n}><span><b>{n}</b></span><span><button className="fm-lien" type="button" onClick={() => retirer(n)}>Retirer</button></span></li>)}</ul>}
    </section>
  );
}

export function Joueurs({ id, enLigne, agir }: { id: string; enLigne: boolean; agir: (a: string, arg?: string) => Promise<boolean> }) {
  const appel = useOutil(id);
  const [d, setD] = useState<{ whitelist: string[]; ops: string[]; bannis: { nom: string; raison: string }[]; ips_bannies: string[] } | null>(null);
  const [pseudo, setPseudo] = useState("");
  const [m, setM] = useState<{ ok?: string; ko?: string }>({});
  const charger = useCallback(async () => { const r = await appel<{ whitelist: string[]; ops: string[]; bannis: { nom: string; raison: string }[]; ips_bannies: string[] }>("minecraft/joueurs"); if (!r.erreur) setD(r); }, [appel]);
  useEffect(() => { const t = setTimeout(charger, 0); const i = setInterval(charger, 5000); return () => { clearTimeout(t); clearInterval(i); }; }, [charger]);

  const cmd = async (c: string, ok: string) => {
    if (!enLigne) { setM({ ko: "Le serveur doit être en ligne." }); return; }
    setM({}); if (await agir("console", c)) { setM({ ok }); setTimeout(charger, 3000); }
  };
  const valide = /^[A-Za-z0-9_]{3,16}$/.test(pseudo);
  return (
    <div className="ec-grille" role="tabpanel">
      <section className="ec-carte ec-carte--large">
        <div className="ec-carte__tete"><h2>Gérer un joueur</h2></div>
        <div className="fm-ligne">
          <input value={pseudo} onChange={(e) => setPseudo(e.target.value.trim())} maxLength={16} placeholder="Pseudo Minecraft" aria-label="Pseudo du joueur" />
          <button className="btn btn--secondary btn--petit" type="button" disabled={!valide} onClick={() => cmd(`whitelist add ${pseudo}`, `${pseudo} ajouté à la liste blanche.`)}>Liste blanche</button>
          <button className="btn btn--secondary btn--petit" type="button" disabled={!valide} onClick={() => cmd(`op ${pseudo}`, `${pseudo} est opérateur.`)}>Opérateur</button>
          <button className="btn btn--secondary btn--petit" type="button" disabled={!valide} onClick={() => cmd(`kick ${pseudo}`, `${pseudo} expulsé.`)}>Expulser</button>
          <button className="btn btn--secondary btn--petit ec-danger" type="button" disabled={!valide} onClick={() => cmd(`ban ${pseudo}`, `${pseudo} banni.`)}>Bannir</button>
        </div>
        <p className="ec-note">Les actions passent par la console du serveur, qui doit être en ligne. Activez la liste blanche dans l&apos;onglet Réglages du jeu pour n&apos;accepter que ces joueurs.</p>
        <Message m={m} />
      </section>
      {d && <>
        <Liste titre="Liste blanche" noms={d.whitelist} retirer={(n) => cmd(`whitelist remove ${n}`, `${n} retiré.`)} />
        <Liste titre="Opérateurs" noms={d.ops} retirer={(n) => cmd(`deop ${n}`, `${n} n'est plus opérateur.`)} />
        <Liste titre="Joueurs bannis" noms={d.bannis.map((b) => b.nom)} retirer={(n) => cmd(`pardon ${n}`, `${n} débanni.`)} />
        <Liste titre="Adresses IP bannies" noms={d.ips_bannies} retirer={(n) => cmd(`pardon-ip ${n}`, `${n} débannie.`)} />
      </>}
    </div>
  );
}
