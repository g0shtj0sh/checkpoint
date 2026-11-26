import type { Metadata } from "next";
import { PageTexte } from "../_page-texte";

export const metadata: Metadata = { title: 'Conditions générales de vente' };

const SECTIONS: [string, string[]][] = [
    ['Demandes', ["Une demande envoyée depuis le site est enregistrée avec une référence. Elle ne vaut pas commande et n'entraîne aucun paiement."]],
    ['Prix', ["Les prix sont indiqués toutes taxes comprises, par mois, à titre de démonstration. Les remises s'appliquent sur 3, 6 ou 12 mois."]],
    ['Durée', ["Les offres présentées sont sans engagement au mois ; une offre de 3, 6 ou 12 mois serait payable d'avance."]],
    ["Changement d'offre", ['Le passage à un palier supérieur serait calculé au prorata des jours restants.']],
];

export default function Page() {
  return <PageTexte titre={'Conditions générales de vente'} intro={"Projet de démonstration : aucune commande n'est facturée et aucun serveur n'est créé."} sections={SECTIONS} />;
}
