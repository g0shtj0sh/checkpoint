"use client";

import { useActionState } from "react";
import { envoyerReponse, ouvrirTicket, type EtatTicket } from "./actions";

export function FormulaireNouveauTicket() {
  const [etat, action, enCours] = useActionState<EtatTicket, FormData>(ouvrirTicket, {});
  const e = etat.erreurs ?? {};
  return (
    <form className="ec-form" action={action} noValidate>
      <div className="field"><label htmlFor="t-sujet">Sujet</label>
        <input id="t-sujet" name="sujet" defaultValue={etat.valeurs?.sujet} aria-invalid={!!e.sujet} aria-describedby="t-sujet-err" placeholder="Par exemple : ajouter un plugin" />
        <p className="field__error" id="t-sujet-err" hidden={!e.sujet}>{e.sujet}</p>
      </div>
      <div className="field"><label htmlFor="t-msg">Message</label>
        <textarea id="t-msg" name="message" rows={4} defaultValue={etat.valeurs?.message} aria-invalid={!!e.message} aria-describedby="t-msg-err" />
        <p className="field__error" id="t-msg-err" hidden={!e.message}>{e.message}</p>
      </div>
      <div className="btn-row"><button className="btn btn--primary" type="submit" disabled={enCours}>{enCours ? "Envoi…" : "Ouvrir un ticket"}</button></div>
    </form>
  );
}

export function FormulaireReponse({ numero, resolu }: { numero: string; resolu: boolean }) {
  const [etat, action, enCours] = useActionState<EtatTicket, FormData>(envoyerReponse, {});
  const e = etat.erreurs ?? {};
  return (
    <form className="ec-form ec-reponse" action={action} noValidate>
      <input type="hidden" name="numero" value={numero} />
      <div className="field"><label htmlFor="r-msg">{resolu ? "Répondre (le ticket sera rouvert)" : "Votre réponse"}</label>
        <textarea id="r-msg" name="message" rows={3} defaultValue={etat.valeurs?.message} aria-invalid={!!e.message} aria-describedby="r-msg-err" />
        <p className="field__error" id="r-msg-err" hidden={!e.message}>{e.message}</p>
      </div>
      <div className="btn-row"><button className="btn btn--primary" type="submit" disabled={enCours}>{enCours ? "Envoi…" : "Envoyer"}</button></div>
    </form>
  );
}
