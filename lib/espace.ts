// The demonstration customer account: one fictitious customer with a Minecraft server.
// Nothing here is real: the customer area shows what a Checkpoint customer would see.

export type Serveur = {
  id: string;
  jeu: string;
  nom: string;
  offre: string;
  logiciel: string;
  version: string;
  adresse: string;
  port: number;
  emplacement: string;
  ram: number; // Mo
  disque: number; // Mo
  cpu: number; // % of one core x 100
  joueursMax: number;
  prix: number; // centimes per month
  renouvellement: string;
  creeLe: string;
};

export const CLIENT = {
  prenom: "Alex",
  nom: "Martin",
  email: "alex.martin@checkpoint.example",
  numero: "CL-00412",
  depuis: "2026-09-14",
  langue: "Français",
};

export const SERVEURS: Serveur[] = [
  {
    id: "survie-entre-amis",
    jeu: "minecraft",
    nom: "Survie entre amis",
    offre: "Minecraft 8 Go",
    logiciel: "Paper",
    version: "1.21.10",
    adresse: "mc-survie.checkpoint.example",
    port: 25565,
    emplacement: "Europe (Paris)",
    ram: 8192,
    disque: 40960,
    cpu: 400,
    joueursMax: 20,
    prix: 1299,
    renouvellement: "2026-12-14",
    creeLe: "2026-09-14",
  },
];

export type Facture = { numero: string; date: string; libelle: string; montant: number; statut: "Payée" | "À venir"; moyen: string };

export const FACTURES: Facture[] = [
  { numero: "F-2026-0412-04", date: "2026-12-14", libelle: "Minecraft 8 Go, décembre", montant: 1299, statut: "À venir", moyen: "Carte bancaire •••• 4242" },
  { numero: "F-2026-0412-03", date: "2026-11-14", libelle: "Minecraft 8 Go, novembre", montant: 1299, statut: "Payée", moyen: "Carte bancaire •••• 4242" },
  { numero: "F-2026-0412-02", date: "2026-10-14", libelle: "Minecraft 8 Go, octobre", montant: 1299, statut: "Payée", moyen: "Carte bancaire •••• 4242" },
  { numero: "F-2026-0412-01", date: "2026-09-14", libelle: "Minecraft 8 Go, septembre", montant: 1299, statut: "Payée", moyen: "Carte bancaire •••• 4242" },
];

export type Ticket = { numero: string; sujet: string; date: string; statut: "Ouvert" | "Résolu"; dernier: string };

export const TICKETS: Ticket[] = [
  { numero: "T-1187", sujet: "Installer le pack de mods Create", date: "2026-11-24", statut: "Ouvert", dernier: "Le support a proposé une version compatible avec Paper 1.21." },
  { numero: "T-1102", sujet: "Changer le port du serveur", date: "2026-10-03", statut: "Résolu", dernier: "Port 25565 attribué, enregistrement DNS créé." },
];

export const ACTIVITE: [string, string][] = [
  ["Aujourd'hui, 09:12", "Sauvegarde automatique de « Survie entre amis » terminée (1,8 Go)"],
  ["Hier, 21:47", "14 joueurs connectés en même temps, record du mois"],
  ["24 nov., 18:05", "Ticket T-1187 ouvert : installer le pack de mods Create"],
  ["14 nov., 00:01", "Facture F-2026-0412-03 payée, 12,99 €"],
];

export const trouverServeur = (id: string) => SERVEURS.find((s) => s.id === id) ?? null;

export const dateCourte = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
