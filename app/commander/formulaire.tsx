"use client";

import { useActionState } from "react";
import { envoyerDemande, type EtatFormulaire } from "./actions";

type OffreChoix = { slug: string; nom: string; prix: string };

const champ =
  "mt-2 w-full rounded-xl border border-bord bg-fond px-4 py-3 text-texte outline-none placeholder:text-doux/60 focus:border-accent";

function Erreur({ texte }: { texte?: string }) {
  return texte ? <p className="mt-1.5 text-sm text-red-300">{texte}</p> : null;
}

export function Formulaire({ offres, offreChoisie }: { offres: OffreChoix[]; offreChoisie: string }) {
  const [etat, action, enCours] = useActionState<EtatFormulaire, FormData>(envoyerDemande, {});
  const v = etat.valeurs;

  return (
    <form action={action} noValidate className="space-y-6 rounded-2xl border border-bord bg-carte p-6 sm:p-8">
      {etat.erreurs?.general && (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {etat.erreurs.general}
        </p>
      )}
      <div>
        <label htmlFor="offre" className="text-sm font-medium">Offre</label>
        <select id="offre" name="offre" defaultValue={v?.offre ?? offreChoisie} className={champ} required>
          <option value="">— Choisir une offre —</option>
          {offres.map((o) => (
            <option key={o.slug} value={o.slug}>{o.nom} — {o.prix} / mois</option>
          ))}
        </select>
        <Erreur texte={etat.erreurs?.offre} />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="nom" className="text-sm font-medium">Nom</label>
          <input id="nom" name="nom" defaultValue={v?.nom} className={champ} placeholder="Alex Martin" autoComplete="off" />
          <Erreur texte={etat.erreurs?.nom} />
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-medium">Adresse e-mail</label>
          <input id="email" name="email" type="email" defaultValue={v?.email} className={champ} placeholder="alex@exemple.fr" autoComplete="off" />
          <Erreur texte={etat.erreurs?.email} />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="text-sm font-medium">
          Message <span className="text-doux">(facultatif)</span>
        </label>
        <textarea id="message" name="message" rows={4} defaultValue={v?.message} className={champ} placeholder="Nom du serveur, mods souhaités…" />
        <Erreur texte={etat.erreurs?.message} />
      </div>
      <p className="text-xs text-doux">
        Démonstration : utilisez des données fictives. Aucune commande ni aucun paiement ne sont réalisés.
      </p>
      <button
        type="submit"
        disabled={enCours}
        className="w-full rounded-xl bg-accent px-6 py-3 font-medium text-fond hover:bg-accent/90 disabled:opacity-60"
      >
        {enCours ? "Envoi…" : "Envoyer la demande"}
      </button>
    </form>
  );
}
