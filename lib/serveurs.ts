import { randomBytes } from "node:crypto";
import { connection } from "next/server";
import { db } from "./db";
import { CLIENT } from "./espace";
import { devis } from "./tarif";
import { dateHeure } from "./format";

// Les vrais serveurs de jeu du compte de démonstration. Le site n'écrit que des lignes (serveurs,
// serveur_commandes) et lit l'état ; le provisionneur de la VM crée les conteneurs et tient l'état à jour.

export const JEUX_SERVEUR = {
  minecraft: { nom: "Minecraft", prefixe: "mc" },
  fivem: { nom: "FiveM", prefixe: "fm" },
  unturned: { nom: "Unturned", prefixe: "ut" },
  "garrys-mod": { nom: "Garry's Mod", prefixe: "gm" },
} as const;
export type JeuServeur = keyof typeof JEUX_SERVEUR;
export const estJeuServeur = (j: string): j is JeuServeur => Object.hasOwn(JEUX_SERVEUR, j);

export const STATUTS: Record<string, { libelle: string; classe: "ok" | "ko" | "attente" }> = {
  creation: { libelle: "Création", classe: "attente" },
  installation: { libelle: "Installation", classe: "attente" },
  en_ligne: { libelle: "En ligne", classe: "ok" },
  demarrage: { libelle: "Démarrage…", classe: "attente" },
  arret: { libelle: "Arrêt…", classe: "attente" },
  arrete: { libelle: "Arrêté", classe: "ko" },
  erreur: { libelle: "Erreur", classe: "ko" },
  suppression: { libelle: "Suppression…", classe: "attente" },
  supprime: { libelle: "Supprimé", classe: "ko" },
};

export const HOTE = "checkpoint.ad.jcorp";
export const adresse = (port: number | null) => (port ? `${HOTE}:${port}` : null);
export const ID_SERVEUR = /^(mc|fm|ut|gm)-[0-9a-f]{6}$/;
export const ACTIONS = ["demarrer", "arreter", "redemarrer", "console", "supprimer"] as const;
export type ActionServeur = (typeof ACTIONS)[number];

// Clés de configuration montrables au client : la clé de licence FiveM n'en fait jamais partie
const CONFIG_PUBLIQUE = ["palier", "stockage", "emplacement", "sauvegarde", "duree"];

export type Serveur = {
  id: string; jeu: JeuServeur; nom: string; commande: string | null; statut: string; message: string | null;
  port: number | null; ram_mo: number; joueurs_max: number; cpu_pct: number | null; ram_utilisee_mo: number | null;
  joueurs: number | null; cree_le: string; maj_le: string | null; configuration: Record<string, string>;
  /** FiveM : vrai si aucune clé de licence n'est enregistrée (la clé elle-même n'est jamais renvoyée) */
  licenceManquante?: boolean;
};

const COLONNES = `id, jeu, nom, commande, statut, message, port, ram_mo, joueurs_max, cpu_pct, ram_utilisee_mo, joueurs, cree_le, maj_le, configuration`;

function nettoyer(r: Serveur): Serveur {
  const c: Record<string, string> = {};
  for (const k of CONFIG_PUBLIQUE) if (r.configuration?.[k] != null) c[k] = String(r.configuration[k]);
  return { ...r, configuration: c, licenceManquante: r.jeu === "fivem" ? !r.configuration?.licence : undefined };
}

async function requete<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  await connection();
  const pool = await db();
  const { rows } = await pool.query(sql, params);
  return rows as T[];
}

export async function listerServeurs(): Promise<Serveur[]> {
  const rows = await requete<Serveur>(`SELECT ${COLONNES} FROM serveurs WHERE client = $1 AND statut <> 'supprime' ORDER BY cree_le DESC`, [CLIENT.numero]);
  return rows.map(nettoyer);
}

export async function lireServeur(id: string): Promise<Serveur | null> {
  if (!ID_SERVEUR.test(id)) return null;
  const rows = await requete<Serveur>(`SELECT ${COLONNES} FROM serveurs WHERE id = $1 AND client = $2 AND statut <> 'supprime'`, [id, CLIENT.numero]);
  return rows[0] ? nettoyer(rows[0]) : null;
}

export async function serveurDeCommande(reference: string): Promise<string | null> {
  const rows = await requete<{ id: string }>("SELECT id FROM serveurs WHERE commande = $1 AND client = $2 LIMIT 1", [reference, CLIENT.numero]);
  return rows[0]?.id ?? null;
}

export type Journal = { id: number; ligne: string; cree_le: string };
export type CommandeServeur = { id: number; action: string; argument: string | null; statut: string; resultat: string | null; cree_le: string };

export async function lireJournal(id: string): Promise<Journal[]> {
  const rows = await requete<Journal>(
    "SELECT id, ligne, cree_le FROM (SELECT id, ligne, cree_le FROM serveur_journal WHERE serveur = $1 ORDER BY id DESC LIMIT 200) j ORDER BY id",
    [id],
  );
  return rows.map((r) => ({ ...r, id: Number(r.id) }));
}

export async function dernieresCommandes(id: string): Promise<CommandeServeur[]> {
  return requete<CommandeServeur>(
    "SELECT id, action, argument, statut, resultat, cree_le FROM serveur_commandes WHERE serveur = $1 ORDER BY id DESC LIMIT 10",
    [id],
  );
}

// Crée la ligne du serveur après le paiement ; le provisionneur la prend en charge (statut « creation »).
export async function creerServeur(d: { jeu: JeuServeur; commande: string; nom: string; configuration: Record<string, string> }): Promise<string> {
  const pool = await db();
  const existe = await pool.query("SELECT id FROM serveurs WHERE commande = $1", [d.commande]);
  if (existe.rowCount) return existe.rows[0].id; // une commande payée ne crée jamais deux serveurs
  const palier = Number(d.configuration.palier) || 0;
  let ram_mo: number, joueurs_max: number;
  if (d.jeu === "minecraft") {
    ram_mo = Math.min(Math.max(palier, 1), 64) * 1024;
    joueurs_max = 20;
  } else {
    joueurs_max = Math.min(Math.max(palier, 1), 256);
    ram_mo = d.jeu === "fivem" ? (joueurs_max > 48 ? 8192 : 4096) : joueurs_max > 32 ? 4096 : 2048;
  }
  const id = `${JEUX_SERVEUR[d.jeu].prefixe}-${randomBytes(3).toString("hex")}`;
  await pool.query(
    `INSERT INTO serveurs (id, client, commande, jeu, nom, configuration, ram_mo, joueurs_max, statut)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'creation')`,
    [id, CLIENT.numero, d.commande, d.jeu, d.nom, JSON.stringify(d.configuration), ram_mo, joueurs_max],
  );
  return id;
}

export async function demanderAction(id: string, action: ActionServeur, argument: string | null): Promise<number> {
  const pool = await db();
  const r = await pool.query("INSERT INTO serveur_commandes (serveur, action, argument) VALUES ($1, $2, $3) RETURNING id", [id, action, argument]);
  return r.rows[0].id;
}

export async function commandesEnAttente(id: string): Promise<number> {
  const pool = await db();
  const r = await pool.query("SELECT count(*)::int AS n FROM serveur_commandes WHERE serveur = $1 AND statut = 'en_attente'", [id]);
  return r.rows[0].n;
}

// Factures : une commande est rattachée au client par la colonne demandes.client (commandes récentes)
// ou, pour les commandes plus anciennes, par le serveur de jeu qu'elle a créé
// créé par la commande. On ne montre donc que les commandes payées qui ont produit un serveur du client.
export type Facture = { facture: string; reference: string; produit: string; configuration: Record<string, string> | null; total_mensuel: number; moyen_paiement: string | null; paye_le: string; serveur: string | null; nom: string; actif: boolean };

export async function listerFactures(): Promise<Facture[]> {
  const rows = await requete<Facture>(
    `SELECT d.facture, d.reference, d.produit, d.configuration, d.total_mensuel, d.moyen_paiement, d.paye_le, s.id AS serveur, s.nom, COALESCE(s.statut <> 'supprime', true) AS actif
       FROM demandes d LEFT JOIN serveurs s ON s.commande = d.reference
      WHERE d.statut = 'payee' AND (d.client = $1 OR s.client = $1) ORDER BY d.paye_le DESC`,
    [CLIENT.numero],
  );
  // VPS et bot Discord n'ont pas de serveur de jeu : le libellé vient du produit commandé
  return rows.map((f) => ({ ...f, nom: f.nom ?? devis(f.produit, f.configuration ?? {})?.titre ?? f.produit }));
}

export type Evenement = { quand: string; texte: string; lien: string | null };

export async function activiteRecente(): Promise<Evenement[]> {
  return requete<Evenement>(
    `SELECT * FROM (
       SELECT s.cree_le AS quand, 'Serveur « ' || s.nom || ' » commandé' AS texte, '/espace-client/serveurs/' || s.id AS lien
         FROM serveurs s WHERE s.client = $1 AND s.statut <> 'supprime'
       UNION ALL
       SELECT d.paye_le, 'Facture ' || d.facture || ' payée, ' || replace(to_char(d.total_mensuel / 100.0, 'FM999990.00'), '.', ',') || chr(160) || '€', '/espace-client/factures'
         FROM demandes d JOIN serveurs s ON s.commande = d.reference WHERE s.client = $1 AND d.statut = 'payee'
       UNION ALL
       SELECT t.cree_le, 'Ticket ' || t.numero || ' ouvert : ' || t.sujet, '/espace-client/support/' || t.numero
         FROM tickets t WHERE t.client = $1
     ) e WHERE quand IS NOT NULL ORDER BY quand DESC LIMIT 6`,
    [CLIENT.numero],
  );
}

export const quand = dateHeure;
