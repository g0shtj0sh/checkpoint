import type { Metadata } from "next";
import { PageTexte } from "@/app/_page-texte";

export const metadata: Metadata = { title: "Conditions générales de vente" };

// Consumer sales of an online service: Code de la consommation, articles L111-1 (information), L221-5 and L221-14
// (distance contracts, order button), L221-18 and L221-28 (withdrawal and its exception), L215-1 (tacit renewal),
// L215-1-1 (termination online), L224-25-12 and following (conformity of digital services), L612-1 (mediation).
const SECTIONS: [string, string[]][] = [
  ["1. Objet et acceptation", [
    "Les présentes conditions régissent la vente, par Checkpoint (JCorp), de serveurs de jeux, de serveurs privés virtuels (VPS) et d'hébergement de bots Discord à des consommateurs et à des professionnels.",
    "Le client les accepte en cochant la case prévue avant de commander. La version applicable est celle en vigueur à la date de la commande.",
    "Projet de démonstration : les commandes passées sur ce site sont enregistrées mais aucun paiement n'est débité et aucun serveur réel n'est livré.",
  ]],
  ["2. Services et caractéristiques", [
    "Chaque offre précise avant la commande ses caractéristiques essentielles : jeu ou système, mémoire ou nombre de joueurs, stockage, emplacement, options et durée. Les ressources annoncées sont dédiées au client.",
  ]],
  ["3. Prix", [
    "Les prix sont indiqués en euros toutes taxes comprises, par mois. Le prix total, remises et options comprises, est affiché sur le récapitulatif avant la validation. Une remise s'applique pour un engagement de 3, 6 ou 12 mois. Le paiement reste mensuel : la première mensualité est réglée à la commande, les suivantes chaque mois pendant la durée choisie.",
    "Checkpoint peut modifier ses tarifs ; le prix applicable est celui affiché lors de la commande, puis lors de chaque renouvellement, après information préalable du client.",
  ]],
  ["4. Commande", [
    "La commande suit les étapes suivantes : choix et configuration de l'offre, récapitulatif, saisie du nom et de l'adresse e-mail, acceptation des conditions, demande d'exécution immédiate, clic sur le bouton « Commander avec obligation de paiement », paiement, puis confirmation avec un numéro de commande et de facture.",
    "Le client peut corriger sa configuration jusqu'au clic sur ce bouton en revenant à la page de l'offre.",
  ]],
  ["5. Paiement", [
    "Le paiement s'effectue par carte bancaire, Apple Pay ou Google Pay, au début de chaque période. En exploitation réelle, il serait traité par un prestataire de paiement certifié PCI DSS, avec l'authentification forte du client ; Checkpoint n'aurait jamais accès aux données de carte. Sur ce site de démonstration, le paiement est simulé.",
  ]],
  ["6. Livraison et exécution", [
    "Le serveur est livré dans la minute suivant la confirmation du paiement, accessible depuis l'espace client. Une confirmation reprenant les informations de la commande est adressée par e-mail.",
  ]],
  ["7. Droit de rétractation", [
    "Le consommateur dispose d'un délai de quatorze jours à compter de la conclusion du contrat pour se rétracter, sans motif, par e-mail au support ou depuis son espace client (article L221-18 du Code de la consommation).",
    "Le serveur étant livré immédiatement, le client demande expressément, en cochant la case prévue, que l'exécution commence avant la fin de ce délai. S'il se rétracte ensuite, il paie le service fourni jusqu'à sa rétractation, au prorata (article L221-25). Le droit de rétractation ne peut plus être exercé une fois le service pleinement exécuté avant la fin du délai (article L221-28, 1°).",
  ]],
  ["8. Durée, renouvellement et résiliation", [
    "Les offres sont conclues pour la durée choisie (1, 3, 6 ou 12 mois) et se renouvellent tacitement pour la même durée. Pour un engagement de plus d'un mois, le client est informé par e-mail entre trois mois et un mois avant l'échéance de sa faculté de ne pas reconduire (article L215-1).",
    "Le client résilie à tout moment depuis son espace client, rubrique Paramètres, par une fonction accessible en quelques clics (article L215-1-1). La résiliation prend effet à la fin de la période en cours ; les données du serveur sont conservées sept jours, puis supprimées.",
  ]],
  ["9. Obligations du client", [
    "Le client utilise ses services conformément à la loi et aux conditions des éditeurs de jeux. Sont interdits notamment l'hébergement de contenus illicites, les attaques contre d'autres systèmes, l'envoi de courriers non sollicités et le minage de cryptomonnaies. En cas de manquement grave, Checkpoint peut suspendre le service après mise en demeure, ou immédiatement si la sécurité de l'infrastructure l'exige.",
  ]],
  ["10. Disponibilité et responsabilité", [
    "Checkpoint met en œuvre les moyens nécessaires à la disponibilité des services, supervisés en permanence ; l'état réel est publié sur la page Statut. Des interruptions pour maintenance peuvent avoir lieu, annoncées à l'avance lorsqu'elles sont planifiées.",
    "Le client reste responsable des données qu'il place sur son serveur et de leur sauvegarde, sauf souscription de l'option de sauvegarde quotidienne.",
  ]],
  ["11. Garantie légale de conformité", [
    "Le client bénéficie de la garantie légale de conformité des contenus et services numériques (articles L224-25-12 et suivants du Code de la consommation) : en cas de défaut de conformité, il peut obtenir la mise en conformité du service, ou à défaut une réduction du prix ou la résolution du contrat.",
  ]],
  ["12. Réclamations et médiation", [
    "Toute réclamation est adressée au support, qui répond sous sept jours. En cas de litige non résolu, le consommateur peut recourir gratuitement à un médiateur de la consommation (article L612-1). En exploitation réelle, Checkpoint indiquerait ici le nom et les coordonnées du médiateur auquel elle adhère, référencé par la Commission d'évaluation et de contrôle de la médiation de la consommation ; aucun médiateur n'est désigné pour ce projet fictif.",
  ]],
  ["13. Données personnelles", ["Les données nécessaires à la commande sont traitées comme indiqué dans la politique de confidentialité."]],
  ["14. Droit applicable", ["Les présentes conditions sont soumises au droit français. Le consommateur conserve la protection des dispositions impératives de la loi de son pays de résidence."]],
];

export default function Page() {
  return <PageTexte titre="Conditions générales de vente" intro="En vigueur au 27 novembre 2026. Projet de démonstration : rien n'est facturé et aucun serveur réel n'est livré." sections={SECTIONS} />;
}
