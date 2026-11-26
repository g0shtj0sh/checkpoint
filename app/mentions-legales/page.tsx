import type { Metadata } from "next";
import { PageTexte } from "../_page-texte";

export const metadata: Metadata = { title: 'Mentions légales' };

const SECTIONS: [string, string[]][] = [
    ['Éditeur', ["JCorp, entreprise fictive créée pour un projet pédagogique. Aucune activité commerciale réelle n'est exercée."]],
    ['Hébergement', ["Le site est hébergé sur l'infrastructure de laboratoire de JCorp : la machine virtuelle JCORP-APP01, avec Dokploy."]],
    ['Photographies', ['Les photographies viennent de Wikimedia Commons, sous licence libre ; leurs auteurs sont cités sur la page Crédits.']],
    ['Marques', ["Les noms de jeux cités appartiennent à leurs éditeurs. Checkpoint n'est affilié à aucun d'eux."]],
];

export default function Page() {
  return <PageTexte titre={'Mentions légales'} intro={"Checkpoint est un site de démonstration réalisé pour l'épreuve du BTS SIO option SISR."} sections={SECTIONS} />;
}
