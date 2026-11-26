"use client";

import { useActionState } from "react";
import { envoyerDemande, type EtatFormulaire } from "./actions";

type OffreChoix = { slug: string; nom: string; prix: string };

function Erreur({ id, texte }: { id: string; texte?: string }) {
  return (
    <p className="field__error" id={id} hidden={!texte}>
      {texte}
    </p>
  );
}

export function Formulaire({ offres, offreChoisie }: { offres: OffreChoix[]; offreChoisie: string }) {
  const [etat, action, enCours] = useActionState<EtatFormulaire, FormData>(envoyerDemande, {});
  const v = etat.valeurs;
  const e = etat.erreurs ?? {};

  return (
    <form action={action} noValidate>
      <div className="form">
        {e.general && <p className="form__status" role="alert">{e.general}</p>}
        <div className="field field--full">
          <label htmlFor="f-offre">Offre</label>
          <select id="f-offre" name="offre" defaultValue={v?.offre ?? offreChoisie} aria-invalid={!!e.offre} aria-describedby="f-offre-err">
            <option value="">Choisir une offre</option>
            {offres.map((o) => (
              <option key={o.slug} value={o.slug}>{o.nom}, {o.prix} par mois</option>
            ))}
          </select>
          <Erreur id="f-offre-err" texte={e.offre} />
        </div>
        <div className="field">
          <label htmlFor="f-nom">Nom</label>
          <input id="f-nom" name="nom" type="text" autoComplete="name" defaultValue={v?.nom} aria-invalid={!!e.nom} aria-describedby="f-nom-err" />
          <Erreur id="f-nom-err" texte={e.nom} />
        </div>
        <div className="field">
          <label htmlFor="f-email">Adresse e-mail</label>
          <input id="f-email" name="email" type="email" inputMode="email" autoComplete="email" defaultValue={v?.email} aria-invalid={!!e.email} aria-describedby="f-email-err" />
          <Erreur id="f-email-err" texte={e.email} />
        </div>
        <div className="field field--full">
          <label htmlFor="f-message">Message, facultatif</label>
          <textarea id="f-message" name="message" rows={4} defaultValue={v?.message} aria-invalid={!!e.message} aria-describedby="f-message-err" />
          <Erreur id="f-message-err" texte={e.message} />
        </div>
        <div className="btn-row">
          <button className="btn btn--primary" type="submit" disabled={enCours}>
            {enCours ? "Envoi en cours" : "Envoyer la demande"}
          </button>
        </div>
        <p className="t-small muted">Projet de démonstration : la demande est enregistrée, sans serveur créé ni paiement.</p>
      </div>
    </form>
  );
}
