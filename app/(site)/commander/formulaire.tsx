"use client";

import Link from "next/link";
import { useActionState } from "react";
import { envoyerDemande, type EtatFormulaire } from "./actions";

function Erreur({ id, texte }: { id: string; texte?: string }) {
  return <p className="field__error" id={id} hidden={!texte}>{texte}</p>;
}

export function Formulaire({ produit, parametres }: { produit: string; parametres: Record<string, string> }) {
  const [etat, action, enCours] = useActionState<EtatFormulaire, FormData>(envoyerDemande, {});
  const v = etat.valeurs;
  const e = etat.erreurs ?? {};
  return (
    <form action={action} noValidate>
      <input type="hidden" name="produit" value={produit} />
      <input type="hidden" name="parametres" value={JSON.stringify(parametres)} />
      <div className="form">
        {e.general && <p className="form__status" role="alert">{e.general}</p>}
        <div className="field">
          <label htmlFor="f-nom">Votre nom</label>
          <input id="f-nom" name="nom" type="text" autoComplete="name" defaultValue={v?.nom} aria-invalid={!!e.nom} aria-describedby="f-nom-err" />
          <Erreur id="f-nom-err" texte={e.nom} />
        </div>
        <div className="field">
          <label htmlFor="f-email">Adresse e-mail</label>
          <input id="f-email" name="email" type="email" inputMode="email" autoComplete="email" defaultValue={v?.email} aria-invalid={!!e.email} aria-describedby="f-email-err" />
          <Erreur id="f-email-err" texte={e.email} />
        </div>
        {produit.startsWith("jeu-") && (
          <div className="field field--full">
            <label htmlFor="f-nomserveur">Nom du serveur, facultatif</label>
            <input id="f-nomserveur" name="nomServeur" type="text" maxLength={40} placeholder="Par exemple : Survie entre amis" defaultValue={v?.nomServeur} aria-invalid={!!e.nomServeur} aria-describedby="f-nomserveur-err" />
            <Erreur id="f-nomserveur-err" texte={e.nomServeur} />
          </div>
        )}
        {produit === "jeu-fivem" && (
          <div className="field field--full">
            <label htmlFor="f-licence">Clé de licence Cfx.re, facultative</label>
            <input id="f-licence" name="licence" type="password" autoComplete="off" spellCheck={false} placeholder="cfxk_…" aria-invalid={!!e.licence} aria-describedby="f-licence-aide f-licence-err" />
            <p className="t-small muted" id="f-licence-aide">FiveM exige une clé gratuite, à créer sur <a className="cmd-lien" href="https://portal.cfx.re" target="_blank" rel="noreferrer">portal.cfx.re</a>. Elle sert uniquement à démarrer votre serveur et n&apos;est plus jamais affichée. Sans clé, le serveur est préparé mais ne démarre pas : ajoutez-la ensuite dans l&apos;onglet « Infos et suppression » du panel.</p>
            <Erreur id="f-licence-err" texte={e.licence} />
          </div>
        )}
        <div className="field field--full">
          <label htmlFor="f-message">Message, facultatif</label>
          <textarea id="f-message" name="message" rows={4} defaultValue={v?.message} aria-invalid={!!e.message} aria-describedby="f-message-err" />
          <Erreur id="f-message-err" texte={e.message} />
        </div>
        <div className="field field--full case">
          <label><input type="checkbox" name="cgv" aria-invalid={!!e.cgv} aria-describedby="f-cgv-err" /> <span>J&apos;ai lu et j&apos;accepte les <Link className="cmd-lien" href="/cgv" target="_blank">conditions générales de vente</Link> et la <Link className="cmd-lien" href="/confidentialite" target="_blank">politique de confidentialité</Link>.</span></label>
          <Erreur id="f-cgv-err" texte={e.cgv} />
        </div>
        <div className="field field--full case">
          <label><input type="checkbox" name="execution" aria-invalid={!!e.execution} aria-describedby="f-exec-err" /> <span>Je demande que mon serveur soit livré immédiatement, avant la fin du délai de rétractation de 14 jours, et je reconnais perdre mon droit de rétractation une fois le service pleinement exécuté.</span></label>
          <Erreur id="f-exec-err" texte={e.execution} />
        </div>
        <div className="btn-row">
          <button className="btn btn--primary" type="submit" disabled={enCours}>{enCours ? "Envoi en cours" : "Commander avec obligation de paiement"}</button>
        </div>
        <p className="t-small muted">Projet de démonstration : le paiement de l&apos;étape suivante est simulé, rien n&apos;est débité.</p>
      </div>
    </form>
  );
}
