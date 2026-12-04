"use client";

import Link from "next/link";
import { useState } from "react";
import { dateJour } from "@/lib/format";

// The customer area's forms. Demonstration account: changes stay in the page and are not saved.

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
        <span><b>Mot de passe</b><small>Modifié le {dateJour("2026-09-14")}</small></span>
        <button className="btn btn--secondary" type="button" disabled title="Non disponible dans la démonstration">Modifier</button>
      </div>
      <div className="ec-ligne-reglage">
        <span><b>Double authentification</b><small>{a2f ? "Activée (démonstration : rien n'est enregistré)." : "Recommandée : un code d'une application en plus du mot de passe."}</small></span>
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
  const fin = dateJour;
  if (fait) {
    const r = serveurs.find((x) => x.id === fait)!;
    return <p className="ec-ok" role="status">Résiliation enregistrée pour « {r.nom} » (démonstration) : le serveur reste actif jusqu&apos;au {fin(r.renouvellement)}, puis ses données sont conservées sept jours.</p>;
  }
  return (
    <div className="ec-form">
      <p className="ec-muted">Résilier arrête le renouvellement : le serveur reste actif jusqu&apos;à la fin de la période payée, sans frais, puis ses données sont conservées sept jours.</p>
      <p className="ec-note">Pour tout arrêter tout de suite (données effacées immédiatement, abonnement terminé), supprimez le serveur depuis son panel, onglet « Infos et suppression » : <Link className="ec-lien" href="/espace-client/serveurs">ouvrir mes serveurs</Link>.</p>
      {!s ? (
        <ul className="ec-liste">
          {serveurs.map((x) => (
            <li key={x.id}><span><b>{x.nom}</b><small>Renouvellement le {fin(x.renouvellement)}</small></span><button className="btn btn--secondary" type="button" onClick={() => setChoix(x.id)}>Résilier l&apos;abonnement</button></li>
          ))}
        </ul>
      ) : (
        <div className="ec-confirmer" role="alertdialog" aria-labelledby="res-h">
          <p id="res-h"><b>Résilier l&apos;abonnement de « {s.nom} » ?</b> Le serveur restera actif jusqu&apos;au {fin(s.renouvellement)}, puis ne sera plus renouvelé.</p>
          <div className="btn-row">
            <button className="btn btn--primary ec-danger--plein" type="button" onClick={() => setFait(s.id)}>Confirmer la résiliation</button>
            <button className="btn btn--secondary" type="button" onClick={() => setChoix(null)}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  );
}
