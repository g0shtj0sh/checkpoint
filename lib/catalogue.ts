// The Checkpoint catalogue: the source the database is seeded from (lib/db.ts) at start-up.
// Checkpoint is a fictitious company (a BTS SISR demonstration): its offers mirror the structure of a
// French game-server host. Prices are in euro cents, per month, all taxes included.

export type Unite = "ram" | "slots";
export type Palier = { libelle: string; valeur: number; prix: number; populaire?: boolean };
export type Remises = { trimestriel: number; semestriel: number; annuel: number };

export type Jeu = {
  slug: string;
  nom: string;
  genre: string; // one line: what kind of game it is
  unite: Unite;
  paliers: Palier[];
  remises: Remises;
  bientot?: boolean;
  photo: string; // stand-in photograph of the game's setting (Wikimedia Commons, see /credits)
  types: string[]; // the kinds of server people run on it
  atout: string; // the game-specific block
};

const R = (t: number, s: number, a: number): Remises => ({ trimestriel: t, semestriel: s, annuel: a });
const slots = (...pairs: [number, number][]): Palier[] => pairs.map(([v, p]) => ({ libelle: `${v} slots`, valeur: v, prix: p }));

export const JEUX: Jeu[] = [
  {
    slug: "minecraft", nom: "Minecraft", genre: "bac à sable et survie en monde de cubes", unite: "ram",
    paliers: [
      { libelle: "4 Go", valeur: 4, prix: 699 }, { libelle: "8 Go", valeur: 8, prix: 1299, populaire: true },
      { libelle: "12 Go", valeur: 12, prix: 1899 }, { libelle: "16 Go", valeur: 16, prix: 2499 }, { libelle: "32 Go", valeur: 32, prix: 4249 },
    ],
    remises: R(5, 9, 20), photo: "f71376820",
    types: ["Survie", "Moddé (Forge, Fabric, NeoForge)", "Créatif", "Mini-jeux", "Réseau Bungee ou Velocity"],
    atout: "Paper, Spigot, Forge, Fabric et NeoForge s'installent en un clic, avec les modpacks CurseForge et Modrinth.",
  },
  {
    slug: "fivem", nom: "FiveM", genre: "serveurs de jeu de rôle multijoueur sur GTA V", unite: "slots",
    paliers: slots([4, 299], [10, 499], [15, 699], [20, 999], [32, 1499], [48, 1899], [64, 2499], [100, 3499], [128, 3999]),
    remises: R(5, 10, 20), photo: "f149816871",
    types: ["Roleplay ESX", "Roleplay QBCore", "Course et drift", "Freeroam"],
    atout: "Builds Legacy et Enhanced, txAdmin préinstallé et base MariaDB incluse pour vos ressources.",
  },
  {
    slug: "rust", nom: "Rust", genre: "survie compétitive en monde ouvert", unite: "slots",
    paliers: slots([20, 1599], [100, 2999], [150, 3999], [200, 4499], [300, 5999], [400, 6999]),
    remises: R(5, 10, 22), photo: "f5255414",
    types: ["Vanilla", "Modded Oxide", "Modded Carbon", "PvE", "Battlefield"],
    atout: "Wipes planifiés, Oxide ou Carbon au choix et cartes procédurales ou personnalisées.",
  },
  {
    slug: "palworld", nom: "Palworld", genre: "survie et capture de créatures en coopération", unite: "slots",
    paliers: slots([8, 1099], [12, 1499], [16, 1899], [20, 2299], [24, 2599], [32, 3199]),
    remises: R(4, 10, 17), photo: "f143579481",
    types: ["Coopération entre amis", "Communauté publique", "PvP"],
    atout: "Réglages du monde modifiables depuis le panel : taux d'expérience, de capture et de récolte.",
  },
  {
    slug: "valheim", nom: "Valheim", genre: "survie viking en coopération", unite: "slots",
    paliers: [{ libelle: "10 slots", valeur: 10, prix: 999 }],
    remises: R(5, 10, 20), photo: "f828522",
    types: ["Coopération", "Moddé BepInEx", "Monde public"],
    atout: "Dix joueurs, le maximum du jeu, avec BepInEx et les mods Thunderstore installables en un clic.",
  },
  {
    slug: "ark-survival-ascended", nom: "ARK: Survival Ascended", genre: "survie et dressage de dinosaures", unite: "slots",
    paliers: slots([20, 1899], [30, 2699], [40, 3499], [50, 4399], [70, 6199], [100, 8499]),
    remises: R(5, 12, 21), photo: "f114658034",
    types: ["PvE", "PvP", "Cluster de cartes", "Moddé CurseForge"],
    atout: "Clusters entre plusieurs cartes et mods CurseForge, avec les réglages du serveur dans le panel.",
  },
  {
    slug: "7-days-to-die", nom: "7 Days to Die", genre: "survie face aux zombies et construction", unite: "slots",
    paliers: slots([8, 699], [12, 999], [16, 1299], [24, 1799]),
    remises: R(5, 10, 20), photo: "f109563128",
    types: ["Survie", "Moddé", "Horde de nuit renforcée"], atout: "Tailles de carte et cycles des hordes réglables depuis le panel.",
  },
  {
    slug: "ark-survival-evolved", nom: "ARK: Survival Evolved", genre: "la première version d'ARK", unite: "slots",
    paliers: slots([20, 799], [40, 1399], [70, 2199], [100, 2999]),
    remises: R(5, 10, 20), photo: "f114658034",
    types: ["PvE", "PvP", "Cluster"], atout: "Toutes les cartes officielles et les mods du Workshop Steam.",
  },
  {
    slug: "garrys-mod", nom: "Garry's Mod", genre: "bac à sable physique et modes de jeu", unite: "slots",
    paliers: slots([16, 399], [32, 699], [64, 1199], [128, 1999]),
    remises: R(5, 10, 20), photo: "f123085284",
    types: ["DarkRP", "Trouble in Terrorist Town", "Sandbox", "Prop Hunt"], atout: "Collections du Workshop Steam chargées au démarrage.",
  },
  {
    slug: "dayz", nom: "DayZ", genre: "survie post-apocalyptique", unite: "slots",
    paliers: slots([20, 799], [40, 1299], [60, 1799], [80, 2299]),
    remises: R(5, 10, 20), photo: "f109563128",
    types: ["Vanilla", "Moddé", "PvE", "Hardcore"], atout: "Chernarus, Livonia et les cartes moddées, avec les mods du Workshop.",
  },
  {
    slug: "hytale", nom: "Hytale", genre: "aventure et création en monde de cubes", unite: "ram",
    paliers: [{ libelle: "4 Go", valeur: 4, prix: 899 }, { libelle: "8 Go", valeur: 8, prix: 1499 }, { libelle: "12 Go", valeur: 12, prix: 2099 }, { libelle: "16 Go", valeur: 16, prix: 2699 }],
    remises: R(5, 10, 20), photo: "f175754824",
    types: ["Aventure", "Créatif", "Mini-jeux"], atout: "Serveur prêt pour les mods et les modes de jeu de la communauté.",
  },
  {
    slug: "redm", nom: "RedM", genre: "jeu de rôle multijoueur sur Red Dead Redemption 2", unite: "slots",
    paliers: slots([4, 299], [16, 699], [32, 1299], [64, 2199]),
    remises: R(5, 10, 20), photo: "f159182147",
    types: ["Roleplay western", "Freeroam"], atout: "txAdmin préinstallé et base MariaDB incluse, comme pour FiveM.",
  },
  {
    slug: "unturned", nom: "Unturned", genre: "survie face aux zombies", unite: "slots",
    paliers: slots([16, 599], [32, 999], [48, 1399], [64, 1799]),
    remises: R(5, 10, 20), photo: "f109563128",
    types: ["Survie", "Roleplay", "Arena"], atout: "Plugins RocketMod et OpenMod, et cartes du Workshop.",
  },
  {
    slug: "satisfactory", nom: "Satisfactory", genre: "construction d'usines en coopération", unite: "slots",
    paliers: slots([4, 1199], [8, 1699], [12, 2299], [16, 2899]),
    remises: R(5, 10, 20), photo: "f22514075",
    types: ["Coopération", "Usine partagée"], atout: "Le serveur garde l'usine en marche quand l'hôte se déconnecte.",
  },
  {
    slug: "terraria", nom: "Terraria", genre: "aventure et construction en 2D", unite: "slots",
    paliers: slots([8, 599], [16, 899], [32, 1399]),
    remises: R(5, 10, 20), photo: "f175754824",
    types: ["Vanilla", "tModLoader", "TShock"], atout: "tModLoader et TShock installables, mondes importables.",
  },
  {
    slug: "arma-reforger", nom: "Arma Reforger", genre: "simulation militaire", unite: "slots",
    paliers: slots([32, 1099], [64, 1799], [96, 2499], [128, 3199]),
    remises: R(5, 10, 20), photo: "f175754824",
    types: ["Conflict", "Game Master", "Moddé"], atout: "Mods de l'Arma Workshop et scénarios Conflict ou Game Master.",
  },
  {
    slug: "farming-simulator-25", nom: "Farming Simulator 25", genre: "simulation agricole en coopération", unite: "slots",
    paliers: slots([4, 499], [8, 799], [12, 1099], [16, 1399]),
    remises: R(5, 10, 20), photo: "f71376820",
    types: ["Ferme en coopération", "Moddé"], atout: "Mods et cartes ajoutés depuis le panel, ferme partagée jour et nuit.",
  },
  { slug: "gta-6", nom: "GTA 6", genre: "monde ouvert", unite: "slots", paliers: [], remises: R(0, 0, 0), bientot: true, photo: "f149816871", types: [], atout: "" },
  { slug: "sixm", nom: "SixM", genre: "jeu de rôle multijoueur", unite: "slots", paliers: [], remises: R(0, 0, 0), bientot: true, photo: "f149816871", types: [], atout: "" },
];

// Options of every game server
export const OPTIONS_JEU = {
  stockage: [
    { libelle: "40 Go", prix: 0 }, { libelle: "60 Go", prix: 199 }, { libelle: "100 Go", prix: 349 }, { libelle: "150 Go", prix: 799 },
  ],
  emplacement: [{ libelle: "Europe (Paris)", prix: 0 }, { libelle: "États-Unis (Est)", prix: 299 }],
  sauvegarde: [{ libelle: "Sans", prix: 0 }, { libelle: "Quotidienne", prix: 249 }],
};

export const DUREES = [
  { cle: "mensuel", libelle: "1 mois", mois: 1 },
  { cle: "trimestriel", libelle: "3 mois", mois: 3 },
  { cle: "semestriel", libelle: "6 mois", mois: 6 },
  { cle: "annuel", libelle: "12 mois", mois: 12 },
] as const;
export type CleDuree = (typeof DUREES)[number]["cle"];

export function remise(r: Remises, d: CleDuree): number {
  return d === "mensuel" ? 0 : r[d];
}

// VPS: three families, the same four tiers, Intel "Classique" (Paris) or AMD "Premium" (Europe)
export type PalierVps = { nom: string; vcpu: number; ram: number; disque: number; debit: number; geekbench: number; prix: number; populaire?: boolean };
export type GammeVps = { slug: string; nom: string; titre: string; acces: string; ideal: string; os: string[]; points: string[]; intel: PalierVps[]; amd: PalierVps[]; remises: Remises };

const tiers = (prix: [number, number, number, number], amd = false): PalierVps[] => [
  { nom: "Bronze", vcpu: 2, ram: 4, disque: amd ? 50 : 40, debit: 400, geekbench: amd ? 2210 : 1493, prix: prix[0] },
  { nom: "Argent", vcpu: 4, ram: 8, disque: amd ? 80 : 60, debit: 800, geekbench: amd ? 4920 : 3579, prix: prix[1] },
  { nom: "Or", vcpu: 6, ram: 16, disque: amd ? 120 : 80, debit: 1200, geekbench: amd ? 6380 : 4508, prix: prix[2], populaire: true },
  { nom: "Diamant", vcpu: 8, ram: 32, disque: amd ? 200 : 130, debit: 1600, geekbench: amd ? 7450 : 5080, prix: prix[3] },
];

export const VPS: GammeVps[] = [
  {
    slug: "linux", nom: "VPS Linux", titre: "Un serveur Linux à vous, avec l'accès root",
    acces: "root en SSH", ideal: "sites web, bots, API, serveurs de jeux installés à la main",
    os: ["Debian 13", "Ubuntu 24.04", "AlmaLinux 9", "Rocky Linux 9"],
    points: ["Accès root en SSH", "Snapshots à la demande", "IPv4 et IPv6 dédiées"],
    intel: tiers([599, 999, 1799, 3299]), amd: tiers([1499, 2499, 3999, 7499], true), remises: R(5, 10, 20),
  },
  {
    slug: "windows", nom: "VPS Windows", titre: "Windows Server avec la licence et le bureau à distance",
    acces: "bureau à distance (RDP)", ideal: "logiciels Windows, serveurs de jeux sous Windows, postes à distance",
    os: ["Windows Server 2022", "Windows Server 2025"],
    points: ["Licence Windows incluse", "Accès RDP administrateur", "IPv4 et IPv6 dédiées"],
    intel: tiers([699, 1199, 2099, 3799]), amd: tiers([1699, 2799, 4299, 7999], true), remises: R(5, 10, 19),
  },
  {
    slug: "pterodactyl", nom: "VPS Pterodactyl", titre: "Le panel Pterodactyl prêt à héberger vos serveurs de jeux",
    acces: "panel Pterodactyl et root", ideal: "plusieurs serveurs de jeux sur une seule machine, revendeurs",
    os: ["Debian 13 avec Pterodactyl et Wings"],
    points: ["Panel et Wings préinstallés", "Accès root en SSH", "Eggs de jeux inclus"],
    intel: tiers([649, 1099, 1999, 3499]), amd: tiers([1599, 2599, 4099, 7799], true), remises: R(5, 10, 20),
  },
];

export const BOTS = [
  { nom: "Basique", vcpu: 4, ram: "2 Go", disque: "10 Go", bases: 3, prix: 199 },
  { nom: "Avancé", vcpu: 5, ram: "10 Go", disque: "15 Go", bases: 4, prix: 399, populaire: true },
  { nom: "Premium", vcpu: 6, ram: "15 Go", disque: "30 Go", bases: 5, prix: 499 },
  { nom: "Illimité", vcpu: 8, ram: "illimitée", disque: "50 Go", bases: 5, prix: 1499 },
];
export const REMISES_BOT = R(5, 10, 20);

// Domain extensions: first year / renewal, per year
export const DOMAINES: [string, number, number][] = [
  [".fr", 1999, 1999], [".com", 2499, 2999], [".be", 1499, 1999], [".eu", 1499, 1999], [".net", 2499, 2499],
  [".org", 2499, 3499], [".biz", 4499, 4499], [".blog", 4999, 5499], [".club", 3999, 5499], [".icu", 1499, 2999],
  [".info", 4499, 5999], [".io", 7999, 8499], [".me", 1999, 4999], [".mobi", 6499, 9999], [".online", 4499, 7499],
  [".site", 4499, 6499], [".top", 2999, 3499], [".vip", 5999, 6499], [".xyz", 2999, 3499],
];

// Demonstration reviews: Checkpoint is fictitious, and so are these players (shown as such on the site).
export type Avis = { auteur: string; jeu: string | null; note: number; texte: string; date: string };
export const AVIS: Avis[] = [
  { auteur: "Lucas", jeu: "minecraft", note: 5, date: "2026-11-02", texte: "Serveur moddé en ligne en deux minutes, et le modpack s'est installé sans rien toucher." },
  { auteur: "Inès", jeu: "minecraft", note: 5, date: "2026-10-21", texte: "On joue à huit sans lag depuis trois mois. Le passage de 8 à 12 Go s'est fait au prorata." },
  { auteur: "Mathis", jeu: "fivem", note: 4, date: "2026-10-30", texte: "txAdmin déjà en place et la base MariaDB fournie : notre serveur RP était prêt le soir même." },
  { auteur: "Sarah", jeu: "rust", note: 5, date: "2026-11-09", texte: "Les wipes planifiés tombent pile à l'heure et Oxide s'installe depuis le panel." },
  { auteur: "Yanis", jeu: "palworld", note: 5, date: "2026-09-28", texte: "J'ai changé les taux de capture sans ouvrir un seul fichier de configuration." },
  { auteur: "Camille", jeu: "valheim", note: 4, date: "2026-10-12", texte: "Le monde tourne même quand je suis déconnectée, mes amis peuvent avancer sans moi." },
  { auteur: "Nathan", jeu: "ark-survival-ascended", note: 5, date: "2026-11-15", texte: "Cluster de trois cartes monté avec le support sur Discord, réponse en dix minutes." },
  { auteur: "Léa", jeu: null, note: 5, date: "2026-11-05", texte: "VPS Linux livré en moins d'une minute, root direct, Docker installé dans la foulée." },
  { auteur: "Hugo", jeu: null, note: 4, date: "2026-10-18", texte: "Mon bot Discord tourne 24 h sur 24 pour 3,99 € et je n'ai plus à laisser mon PC allumé." },
  { auteur: "Emma", jeu: null, note: 5, date: "2026-11-11", texte: "Le domaine et le VPS chez le même hébergeur, la zone DNS se règle en deux minutes." },
];

export const NOTE_GLOBALE = { note: 4.6, avis: 412 };

export function prixEuros(centimes: number): string {
  return (centimes / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}
export function prixAppel(j: Jeu): number | null {
  return j.paliers.length ? Math.min(...j.paliers.map((p) => p.prix)) : null;
}
