import { Pool } from "pg";

// Connexion à PostgreSQL. L'adresse vient de la variable DATABASE_URL,
// définie dans Dokploy (onglet Environment) : aucun secret dans le code.
const globalForDb = globalThis as unknown as {
  pool?: Pool;
  schemaPret?: Promise<void>;
};

function getPool(): Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL n'est pas définie");
  }
  globalForDb.pool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 5000,
  });
  return globalForDb.pool;
}

// Offres de démonstration, insérées une seule fois (clé : slug).
const OFFRES = [
  ["minecraft-starter", "Minecraft Starter", "jeu", "Minecraft", "Pour une petite bande d'amis : survie, mods légers et sauvegarde quotidienne.", 2, 4, 30, 10, 499, true],
  ["minecraft-pro", "Minecraft Pro", "jeu", "Minecraft", "Pour une communauté : modpacks lourds, plugins et monde persistant.", 4, 8, 60, 50, 999, true],
  ["valheim", "Valheim", "jeu", "Valheim", "Un monde viking partagé, sauvegardé et disponible jour et nuit.", 2, 4, 30, 10, 599, false],
  ["rust", "Rust", "jeu", "Rust", "Serveur de survie compétitif, carte personnalisable et wipes planifiés.", 4, 12, 80, 100, 1499, true],
  ["palworld", "Palworld", "jeu", "Palworld", "Capture, construction et exploration en coopération.", 4, 16, 60, 32, 1299, false],
  ["ark", "ARK: Survival Ascended", "jeu", "ARK", "Dinosaures, tribus et grandes cartes : la ressource pour les gros serveurs.", 6, 16, 120, 70, 1899, false],
  ["vps-essentiel", "VPS Essentiel", "vps", null, "Un serveur Linux à vous pour un bot Discord, un site ou un petit service.", 2, 4, 40, null, 699, false],
  ["vps-performance", "VPS Performance", "vps", null, "Plus de cœurs et de mémoire pour vos projets exigeants.", 6, 16, 160, null, 2499, false],
] as const;

async function preparerSchema(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS offres (
      id            SERIAL PRIMARY KEY,
      slug          TEXT UNIQUE NOT NULL,
      nom           TEXT NOT NULL,
      categorie     TEXT NOT NULL CHECK (categorie IN ('jeu', 'vps')),
      jeu           TEXT,
      description   TEXT NOT NULL,
      cpu           INTEGER NOT NULL,
      ram_go        INTEGER NOT NULL,
      stockage_go   INTEGER NOT NULL,
      joueurs       INTEGER,
      prix_centimes INTEGER NOT NULL,
      mis_en_avant  BOOLEAN NOT NULL DEFAULT FALSE,
      actif         BOOLEAN NOT NULL DEFAULT TRUE
    );
    CREATE TABLE IF NOT EXISTS demandes (
      id         SERIAL PRIMARY KEY,
      reference  TEXT UNIQUE NOT NULL,
      offre_id   INTEGER NOT NULL REFERENCES offres(id),
      nom        TEXT NOT NULL,
      email      TEXT NOT NULL,
      message    TEXT,
      cree_le    TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  for (const o of OFFRES) {
    await pool.query(
      `INSERT INTO offres (slug, nom, categorie, jeu, description, cpu, ram_go, stockage_go, joueurs, prix_centimes, mis_en_avant)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (slug) DO NOTHING`,
      [...o],
    );
  }
}

// Renvoie une connexion prête : tables créées et offres chargées au premier appel.
export async function db(): Promise<Pool> {
  const pool = getPool();
  globalForDb.schemaPret ??= preparerSchema(pool).catch((e) => {
    globalForDb.schemaPret = undefined;
    throw e;
  });
  await globalForDb.schemaPret;
  return pool;
}
