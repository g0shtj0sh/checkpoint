import type { Metadata } from "next";
import { PageTexte } from "@/app/_page-texte";

export const metadata: Metadata = { title: "Politique de confidentialité" };

// Information owed to the person under articles 13 and 14 of the GDPR (règlement UE 2016/679), and the cookie rules
// of article 82 of the loi Informatique et Libertés.
const SECTIONS: [string, string[]][] = [
  ["Responsable du traitement", [
    "JCorp, éditrice du site Checkpoint (entreprise fictive d'un projet pédagogique), représentée par Joshua Fernandes. Contact pour toute question sur vos données : support@checkpoint.example (adresse fictive).",
  ]],
  ["Données collectées", [
    "Lors d'une commande : l'offre et sa configuration, votre nom, votre adresse e-mail, un message facultatif, la date d'acceptation des conditions, le moyen de paiement choisi et le numéro de facture.",
    "Aucune donnée de carte bancaire n'est collectée ni conservée par le site.",
    "Les journaux techniques du serveur enregistrent les démarrages de l'application et les erreurs, sans données de commande.",
  ]],
  ["Finalités et bases légales", [
    "Traiter la commande, livrer et gérer le service, répondre au support : exécution du contrat (article 6.1.b du RGPD).",
    "Établir et conserver les factures : obligation légale (article 6.1.c).",
    "Assurer la sécurité et la disponibilité du site : intérêt légitime de l'éditeur (article 6.1.f).",
  ]],
  ["Destinataires", [
    "Les données sont réservées à l'équipe de JCorp. En exploitation réelle, le prestataire de paiement recevrait les seules données nécessaires au paiement. Aucune donnée n'est vendue ni cédée.",
  ]],
  ["Lieu de stockage", [
    "Les données sont stockées dans la base PostgreSQL du site, sur l'infrastructure de laboratoire du projet, en France. Aucune donnée n'est transférée hors de l'Union européenne : les polices de caractères et les images sont servies par le site lui-même, sans appel à un service tiers.",
  ]],
  ["Durées de conservation", [
    "Données du client et des commandes : pendant la relation contractuelle, puis trois ans après la dernière commande à des fins de preuve et de relation client.",
    "Factures et pièces comptables : dix ans (article L123-22 du Code de commerce).",
    "Données d'un serveur résilié : sept jours après la fin du service.",
    "Journaux techniques : quatorze jours.",
  ]],
  ["Vos droits", [
    "Vous disposez des droits d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité de vos données, ainsi que du droit de définir des directives sur leur sort après votre décès. Exercez-les par e-mail au contact ci-dessus, en indiquant votre numéro de commande ; une réponse est donnée sous un mois.",
    "Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL, sur cnil.fr.",
  ]],
  ["Cookies et traceurs", [
    "Le site ne dépose aucun cookie publicitaire, de mesure d'audience ou de réseau social : aucun bandeau de consentement n'est donc nécessaire. Seuls des éléments strictement nécessaires au fonctionnement peuvent être enregistrés dans votre navigateur, comme la session de l'espace client ; ils sont exemptés de consentement (article 82 de la loi Informatique et Libertés).",
  ]],
  ["Sécurité", [
    "La base de données n'est pas exposée sur le réseau, ses identifiants ne figurent pas dans le code du site et les prix sont recalculés par le serveur à chaque commande.",
  ]],
];

export default function Page() {
  return <PageTexte titre="Politique de confidentialité" intro="Ce que Checkpoint enregistre, pourquoi, combien de temps, et vos droits. Mise à jour le 27 novembre 2026." sections={SECTIONS} />;
}
