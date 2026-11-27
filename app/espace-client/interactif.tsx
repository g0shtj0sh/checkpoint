"use client";

import { useState } from "react";
import type { Ticket } from "@/lib/espace";

// The customer area's forms. Demonstration account: changes stay in the page and are not saved.

export function NouveauTicket({ tickets }: { tickets: Ticket[] }) {
  const [liste, setListe] = useState(tickets);
  const [sujet, setSujet] = useState("");
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const envoyer = (e: React.FormEvent) => {
    e.preventDefault();
    if (sujet.trim().length < 4) return setErreur("Écrivez un sujet d'au moins 4 caractères.");
    const n = `T-${1188 + liste.length - tickets.length}`;
    setListe([{ numero: n, sujet: sujet.trim(), date: new Date().toISOString(), statut: "Ouvert", dernier: "Ticket reçu, un membre de l'équipe vous répond sous 24 heures." }, ...liste]);
    setSujet(""); setMessage(""); setErreur("");
  };
  return (
    <div className="ec-ticket">
      <form className="ec-form" onSubmit={envoyer} noValidate>
        <div className="field"><label htmlFor="t-sujet">Sujet</label><input id="t-sujet" value={sujet} onChange={(e) => setSujet(e.target.value)} aria-invalid={!!erreur} aria-describedby="t-err" /></div>
        <div className="field"><label htmlFor="t-msg">Message</label><textarea id="t-msg" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} /></div>
        <p className="field__error" id="t-err" hidden={!erreur}>{erreur}</p>
        <div className="btn-row"><button className="btn btn--primary" type="submit">Ouvrir un ticket</button></div>
      </form>
      <ul className="ec-liste ec-liste--tickets">
        {liste.map((t) => (
          <li key={t.numero}>
            <span><b>{t.sujet}</b><small>{t.numero} · {new Date(t.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} · {t.dernier}</small></span>
            <em className={t.statut === "Résolu" ? "ec-pastille ec-pastille--ok" : "ec-pastille ec-pastille--attente"}>{t.statut}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Profil({ client }: { client: { prenom: string; nom: string; email: string; langue: string } }) {
  const [ok, setOk] = useState(false);
  return (
    <form className="ec-form" onSubmit={(e) => { e.preventDefault(); setOk(true); }}>
      <div className="ec-form__2">
        <div className="field"><label htmlFor="p-prenom">Prénom</label><input id="p-prenom" defaultValue={client.prenom} onChange={() => setOk(false)} /></div>
        <div className="field"><label htmlFor="p-nom">Nom</label><input id="p-nom" defaultValue={client.nom} onChange={() => setOk(false)} /></div>
      </div>
      <div className="field"><label htmlFor="p-email">Adresse e-mail</label><input id="p-email" type="email" defaultValue={client.email} onChange={() => setOk(false)} /></div>
      <div className="btn-row"><button className="btn btn--primary" type="submit">Enregistrer</button>{ok && <span className="ec-ok" role="status">Profil enregistré (démonstration)</span>}</div>
    </form>
  );
}

export function Securite() {
  const [a2f, setA2f] = useState(false);
  return (
    <div className="ec-form">
      <div className="ec-ligne-reglage">
        <span><b>Mot de passe</b><small>Modifié le 14 septembre 2026</small></span>
        <span className="btn btn--secondary is-demo">Modifier</span>
      </div>
      <div className="ec-ligne-reglage">
        <span><b>Double authentification</b><small>{a2f ? "Activée : un code est demandé à chaque connexion." : "Recommandée : un code d'une application en plus du mot de passe."}</small></span>
        <button className={a2f ? "ec-interrupteur is-on" : "ec-interrupteur"} type="button" role="switch" aria-checked={a2f} aria-label="Double authentification" onClick={() => setA2f(!a2f)}><span /></button>
      </div>
      <div className="ec-ligne-reglage">
        <span><b>Sessions ouvertes</b><small>Ce navigateur, Paris, maintenant</small></span>
      </div>
    </div>
  );
}

// Termination online in a few clicks (article L215-1-1 du Code de la consommation)
export function Resiliation({ serveurs }: { serveurs: { id: string; nom: string; renouvellement: string }[] }) {
  const [choix, setChoix] = useState<string | null>(null);
  const [fait, setFait] = useState<string | null>(null);
  const s = serveurs.find((x) => x.id === choix);
  const fin = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  if (fait) {
    const r = serveurs.find((x) => x.id === fait)!;
    return <p className="ec-ok" role="status">Résiliation enregistrée pour « {r.nom} » (démonstration) : le serveur reste actif jusqu&apos;au {fin(r.renouvellement)}, puis ses données sont conservées sept jours. Une confirmation est envoyée par e-mail.</p>;
  }
  return (
    <div className="ec-form">
      <p className="ec-muted">La résiliation prend effet à la fin de la période en cours, sans frais.</p>
      {!s ? (
        <ul className="ec-liste">
          {serveurs.map((x) => (
            <li key={x.id}><span><b>{x.nom}</b><small>Renouvellement le {fin(x.renouvellement)}</small></span><button className="btn btn--secondary" type="button" onClick={() => setChoix(x.id)}>Résilier</button></li>
          ))}
        </ul>
      ) : (
        <div className="ec-confirmer" role="alertdialog" aria-labelledby="res-h">
          <p id="res-h"><b>Résilier « {s.nom} » ?</b> Le serveur restera actif jusqu&apos;au {fin(s.renouvellement)}.</p>
          <div className="btn-row">
            <button className="btn btn--primary ec-danger" type="button" onClick={() => setFait(s.id)}>Confirmer la résiliation</button>
            <button className="btn btn--secondary" type="button" onClick={() => setChoix(null)}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  );
}
