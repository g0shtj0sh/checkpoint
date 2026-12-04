// Mises en forme partagées de l'espace client et du tunnel de commande : une seule famille de formats
// pour les dates, les tailles et les pluriels, avec des espaces insécables (jamais de « 3 » seul en fin de ligne).

export const NBSP = "\u00A0";
const FUSEAU = "Europe/Paris";
const nb = (s: string) => s.replace(/ /g, NBSP);

/** « 27 nov. 2026 » */
export const dateJour = (iso: string | Date) =>
  nb(new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: FUSEAU }));

/** « 16:11 » */
export const heureMin = (iso: string | Date) =>
  new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: FUSEAU });

/** « 16:11:52 » (journal de la console) */
export const heureSec = (iso: string | Date) =>
  new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZone: FUSEAU });

/** « 27 nov. 2026 à 16:11 » : le format de toutes les dates, sauf l'en-tête d'un ticket */
export const dateHeure = (iso: string | Date) => `${dateJour(iso)} à ${heureMin(iso)}`;

/** « vendredi 27 novembre 2026 à 16:11 » : réservé à l'en-tête d'un ticket */
export const dateLongue = (iso: string | Date) =>
  `${nb(new Date(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: FUSEAU }))} à ${heureMin(iso)}`;

const nombre = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

/** Taille d'un fichier en octets : « 512 o », « 1,5 Ko », « 4 Mo », « 1,5 Go » */
export function tailleOctets(o: number): string {
  if (o < 1024) return `${o}${NBSP}o`;
  if (o < 1048576) return `${nombre(o / 1024)}${NBSP}Ko`;
  if (o < 1073741824) return `${nombre(o / 1048576)}${NBSP}Mo`;
  return `${nombre(o / 1073741824)}${NBSP}Go`;
}

/** Taille donnée en Mo (mémoire des serveurs) : « 512 Mo », « 1,5 Go », « 8 Go » */
export function tailleMo(mo: number): string {
  return mo >= 1024 ? `${nombre(mo / 1024)}${NBSP}Go` : `${Math.round(mo)}${NBSP}Mo`;
}

/** « 1 message », « 2 messages » (0 reste au singulier, comme en français) */
export const pluriel = (n: number, un: string, plusieurs = `${un}s`) => `${n}${NBSP}${n >= 2 ? plusieurs : un}`;

/** Initiales du compte : « Alice Martin » donne « AM » (même règle dans la barre et dans les messages) */
export function initiales(nom: string): string {
  const mots = nom.trim().split(/\s+/).filter(Boolean);
  return mots.slice(0, 2).map((m) => m[0]!.toUpperCase()).join("");
}

// Mémoire : le provisionneur limite chaque conteneur à min(ram_mo, 3072) Mo (variable CP_RAM_MAX_MO du
// provisionneur, 3072 par défaut), le labo de l'école ayant peu de mémoire. L'écran affiche donc cette limite
// effective et non la mémoire de l'offre. Même règle que provisionneur/provisionneur.py (RAM_MAX).
export const RAM_MAX_LABO_MO = 3072;
export const ramEffective = (ramOffreMo: number) => Math.min(ramOffreMo, RAM_MAX_LABO_MO);
export const ramLimitee = (ramOffreMo: number) => ramOffreMo > RAM_MAX_LABO_MO;
