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
    slug: "garrys-mod", nom: "Garry's Mod", genre: "bac à sable physique et modes de jeu", unite: "slots",
    paliers: slots([16, 399], [32, 699], [64, 1199], [128, 1999]),
    remises: R(5, 10, 20), photo: "f123085284",
    types: ["DarkRP", "Trouble in Terrorist Town", "Sandbox", "Prop Hunt"], atout: "Collections du Workshop Steam chargées au démarrage.",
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
    remises: R(5, 10, 20), bientot: true, photo: "f22514075",
    types: ["Coopération", "Usine partagée"], atout: "Le serveur garde l'usine en marche quand l'hôte se déconnecte.",
  },
  {
    slug: "arma-reforger", nom: "Arma Reforger", genre: "simulation militaire", unite: "slots",
    paliers: slots([32, 1099], [64, 1799], [96, 2499], [128, 3199]),
    remises: R(5, 10, 20), bientot: true, photo: "f175754824",
    types: ["Conflict", "Game Master", "Moddé"], atout: "Mods de l'Arma Workshop et scénarios Conflict ou Game Master.",
  },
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
];

export const BOTS = [
  { nom: "Basique", vcpu: 4, ram: "2 Go", disque: "10 Go", bases: 3, prix: 199 },
  { nom: "Avancé", vcpu: 5, ram: "10 Go", disque: "15 Go", bases: 4, prix: 399, populaire: true },
  { nom: "Premium", vcpu: 6, ram: "15 Go", disque: "30 Go", bases: 5, prix: 499 },
  { nom: "Illimité", vcpu: 8, ram: "illimitée", disque: "50 Go", bases: 5, prix: 1499 },
];
export const REMISES_BOT = R(5, 10, 20);

// Demonstration reviews: Checkpoint is fictitious, and so are these players (shown as such on the site).
export type Avis = { auteur: string; jeu: string | null; note: number; texte: string; date: string };
export const AVIS: Avis[] = [
  { auteur: "Lucas", jeu: "minecraft", note: 5, date: "2026-11-02", texte: "Serveur moddé en ligne en deux minutes, et le modpack s'est installé sans rien toucher." },
  { auteur: "Inès", jeu: "minecraft", note: 5, date: "2026-10-21", texte: "On joue à huit sans lag depuis trois mois. Le passage de 8 à 12 Go s'est fait au prorata." },
  { auteur: "Mathis", jeu: "fivem", note: 4, date: "2026-10-30", texte: "txAdmin déjà en place et la base MariaDB fournie : notre serveur RP était prêt le soir même." },
  { auteur: "Sarah", jeu: "garrys-mod", note: 5, date: "2026-11-09", texte: "Notre serveur DarkRP tourne sans lag et les addons du Workshop se mettent à jour tout seuls." },
  { auteur: "Yanis", jeu: "minecraft", note: 5, date: "2026-09-28", texte: "J'ai changé la version du serveur et ajouté des plugins sans ouvrir un seul fichier de configuration." },
  { auteur: "Camille", jeu: "unturned", note: 4, date: "2026-10-12", texte: "Le serveur tourne même quand je suis déconnectée, mes amis peuvent continuer la partie sans moi." },
  { auteur: "Nathan", jeu: "fivem", note: 5, date: "2026-11-15", texte: "Le support nous a aidés à configurer txAdmin et la base de données sur Discord, réponse en dix minutes." },
  { auteur: "Léa", jeu: null, note: 5, date: "2026-11-05", texte: "VPS Linux livré en moins d'une minute, root direct, Docker installé dans la foulée." },
  { auteur: "Hugo", jeu: null, note: 4, date: "2026-10-18", texte: "Mon bot Discord tourne 24 h sur 24 pour 3,99 € et je n'ai plus à laisser mon PC allumé." },
  { auteur: "Emma", jeu: null, note: 5, date: "2026-11-11", texte: "Le serveur Minecraft et le VPS Linux chez le même hébergeur, tout se gère depuis un seul espace." },
];

export const NOTE_GLOBALE = { note: 4.6, avis: 412 };

// Typography: a number never stays apart from its unit at the end of a line. The no-break space (U+00A0)
// goes between a figure and "€", "%", "Go", "s"... and inside "par mois"; the thousands use the narrow one (U+202F).
export const NBSP = "\u00a0";
const UNITES = "€|%|Go|Mo|To|GHz|MHz|ms|s|h|j/7|j|min|vCPU|pts|mois|jours|heures|secondes|joueurs|slots|Mbit/s|Gbit/s";
const RE_UNITE = new RegExp(`(\\d) (${UNITES})(?![\\p{L}\\d])`, "gu");
export function nbsp(texte: string): string {
  return texte.replace(RE_UNITE, `$1${NBSP}$2`).replace(/€ par mois/g, `€${NBSP}par${NBSP}mois`).replace(/slots?/g, (m) => (m === "slot" ? "joueur" : "joueurs"));
}
// 1493 -> "1 493" (narrow no-break space as the French thousands separator)
export function nombre(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
}
export function prixEuros(centimes: number): string {
  return (centimes / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + NBSP + "€";
}
export const parMois = (centimes: number): string => `${prixEuros(centimes)}${NBSP}par${NBSP}mois`;
export function prixAppel(j: Jeu): number | null {
  return j.paliers.length ? Math.min(...j.paliers.map((p) => p.prix)) : null;
}

// Figures quoted in the site's texts, taken from the catalogue so they can never drift from the offers
const dispos = JEUX.filter((j) => !j.bientot);
export const PRIX_MIN_JEU = prixEuros(Math.min(...dispos.map((j) => prixAppel(j)!)));
export const PRIX_MIN_VPS = prixEuros(Math.min(...VPS.flatMap((g) => g.intel.map((p) => p.prix))));
export const PRIX_MIN_BOT = prixEuros(Math.min(...BOTS.map((b) => b.prix)));
export const REMISE_MAX = Math.max(...dispos.map((j) => j.remises.annuel), ...VPS.map((g) => g.remises.annuel), REMISES_BOT.annuel);

// What a review is about: a game ("jeu:minecraft"), "vps" or "bot". Reviews without a game are sorted by their text.
export function sujetsAvis(a: Avis): string[] {
  const s: string[] = [];
  if (a.jeu) s.push(`jeu:${a.jeu}`);
  if (/VPS/.test(a.texte)) s.push("vps");
  if (/\bbot\b/i.test(a.texte)) s.push("bot");
  for (const j of JEUX) if (!a.jeu && a.texte.includes(j.nom)) s.push(`jeu:${j.slug}`);
  return s;
}
