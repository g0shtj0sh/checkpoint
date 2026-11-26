import type { Metadata } from "next";
import { PageTexte } from "../_page-texte";

export const metadata: Metadata = { title: 'Politique de confidentialité' };

const SECTIONS: [string, string[]][] = [
    ['Données collectées', ["Le formulaire de demande enregistre l'offre choisie, un nom, une adresse e-mail et un message facultatif. Utilisez des données fictives : c'est une démonstration."]],
    ['Stockage', ["Les demandes sont conservées dans la base PostgreSQL du site, sur l'infrastructure de laboratoire de JCorp, et ne sont transmises à personne."]],
    ['Cookies', ["Le site ne dépose aucun cookie de suivi ni de mesure d'audience."]],
    ['Vos droits', ["Pour faire supprimer une demande, donnez sa référence à l'équipe de JCorp."]],
];

export default function Page() {
  return <PageTexte titre={'Politique de confidentialité'} intro={'Ce que le site enregistre, et pourquoi.'} sections={SECTIONS} />;
}
