import type { Metadata } from "next";
import { PageTexte } from "@/app/_page-texte";

export const metadata: Metadata = { title: "Mentions légales" };

// Required by article 6 III of the Loi pour la confiance dans l'économie numérique (LCEN, loi 2004-575).
// JCorp is fictitious: no register number is invented, the page says so.
const SECTIONS: [string, string[]][] = [
  ["Éditeur du site", [
    "Checkpoint est une marque de JCorp, entreprise fictive créée pour un projet pédagogique du BTS SIO option SISR. JCorp n'est pas immatriculée : elle n'a ni numéro SIREN, ni inscription au registre du commerce et des sociétés, ni numéro de TVA intracommunautaire, ni capital social.",
    "En exploitation réelle, cette rubrique indiquerait la dénomination sociale, la forme juridique, le montant du capital, l'adresse du siège, le numéro RCS et le numéro de TVA intracommunautaire.",
  ]],
  ["Directeur de la publication", ["Joshua Fernandes, étudiant en BTS SIO option SISR, auteur du projet."]],
  ["Contact", ["Par e-mail à support@checkpoint.example (adresse fictive) ou sur le serveur Discord du support. Aucune ligne téléphonique n'est ouverte pour ce projet."]],
  ["Hébergement", [
    "Le site est hébergé sur l'infrastructure de laboratoire du projet : la machine virtuelle JCORP-APP01, sous Debian, sur un hyperviseur Proxmox VE de l'établissement de formation. Le déploiement est assuré par Dokploy et la base de données par PostgreSQL.",
    "Le site n'est accessible que depuis le réseau du laboratoire.",
  ]],
  ["Propriété intellectuelle", [
    "Les textes, le logo Checkpoint et la mise en page sont la propriété de leur auteur. Toute reproduction sans autorisation est interdite.",
    "Les noms et visuels des jeux appartiennent à leurs éditeurs respectifs ; ils sont reproduits pour illustrer les offres, dans un projet scolaire sans but commercial. Checkpoint n'est affilié à aucun éditeur de jeu. Les sources de chaque image sont indiquées sur la page Crédits.",
  ]],
  ["Données personnelles", ["Le traitement des données des clients est décrit dans la politique de confidentialité."]],
  ["Droit applicable", ["Le site et ses mentions sont soumis au droit français."]],
];

export default function Page() {
  return <PageTexte titre="Mentions légales" intro="Les informations exigées par la loi pour la confiance dans l'économie numérique, adaptées à un projet de démonstration." sections={SECTIONS} />;
}
