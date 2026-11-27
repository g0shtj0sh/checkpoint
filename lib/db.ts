import { Pool } from "pg";
import { AVIS, BOTS, JEUX, REMISES_BOT, VPS, prixAppel } from "./catalogue";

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

async function preparerSchema(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS produits (
      slug        TEXT PRIMARY KEY,
      categorie   TEXT NOT NULL CHECK (categorie IN ('jeu', 'vps', 'bot', 'domaine')),
      nom         TEXT NOT NULL,
      prix_appel  INTEGER,
      bientot     BOOLEAN NOT NULL DEFAULT FALSE,
      ordre       INTEGER NOT NULL,
      donnees     JSONB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS avis (
      id      SERIAL PRIMARY KEY,
      auteur  TEXT NOT NULL,
      jeu     TEXT,
      note    INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5),
      texte   TEXT NOT NULL,
      publie  DATE NOT NULL,
      UNIQUE (auteur, publie)
    );
    -- table of version 0.2: kept for the requests already recorded
    CREATE TABLE IF NOT EXISTS offres (id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL);
    CREATE TABLE IF NOT EXISTS demandes (
      id         SERIAL PRIMARY KEY,
      reference  TEXT UNIQUE NOT NULL,
      offre_id   INTEGER REFERENCES offres(id),
      nom        TEXT NOT NULL,
      email      TEXT NOT NULL,
      message    TEXT,
      cree_le    TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    ALTER TABLE demandes ALTER COLUMN offre_id DROP NOT NULL;
    ALTER TABLE demandes ADD COLUMN IF NOT EXISTS produit TEXT;
    ALTER TABLE demandes ADD COLUMN IF NOT EXISTS configuration JSONB;
    ALTER TABLE demandes ADD COLUMN IF NOT EXISTS total_mensuel INTEGER;
    ALTER TABLE demandes ADD COLUMN IF NOT EXISTS statut TEXT NOT NULL DEFAULT 'en_attente_paiement';
    ALTER TABLE demandes ADD COLUMN IF NOT EXISTS cgv_acceptees_le TIMESTAMPTZ;
    ALTER TABLE demandes ADD COLUMN IF NOT EXISTS execution_immediate BOOLEAN NOT NULL DEFAULT false;
    ALTER TABLE demandes ADD COLUMN IF NOT EXISTS moyen_paiement TEXT;
    ALTER TABLE demandes ADD COLUMN IF NOT EXISTS paye_le TIMESTAMPTZ;
    ALTER TABLE demandes ADD COLUMN IF NOT EXISTS facture TEXT;
  `);

  // the catalogue: inserted, then kept in step with lib/catalogue.ts at every start
  const lignes: [string, string, string, number | null, boolean, unknown][] = [
    ...JEUX.map((j) => [j.slug, "jeu", j.nom, prixAppel(j), !!j.bientot, j] as [string, string, string, number | null, boolean, unknown]),
    ...VPS.map((v) => [`vps-${v.slug}`, "vps", v.nom, Math.min(...v.intel.map((p) => p.prix)), false, v] as [string, string, string, number | null, boolean, unknown]),
    ["bot-discord", "bot", "Bot Discord", BOTS[0].prix, false, { formules: BOTS, remises: REMISES_BOT }],
  ];
  for (const [i, [slug, categorie, nom, prix, bientot, donnees]] of lignes.entries()) {
    await pool.query(
      `INSERT INTO produits (slug, categorie, nom, prix_appel, bientot, ordre, donnees)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (slug) DO UPDATE SET categorie = EXCLUDED.categorie, nom = EXCLUDED.nom,
         prix_appel = EXCLUDED.prix_appel, bientot = EXCLUDED.bientot, ordre = EXCLUDED.ordre, donnees = EXCLUDED.donnees`,
      [slug, categorie, nom, prix, bientot, i, JSON.stringify(donnees)],
    );
  }
  // products removed from the catalogue leave the database too (VPS Pterodactyl and domain names, 27/11/2026)
  await pool.query("DELETE FROM produits WHERE NOT (slug = ANY($1))", [lignes.map((l) => l[0])]);
  for (const a of AVIS) {
    await pool.query(
      "INSERT INTO avis (auteur, jeu, note, texte, publie) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (auteur, publie) DO UPDATE SET texte = EXCLUDED.texte, jeu = EXCLUDED.jeu, note = EXCLUDED.note",
      [a.auteur, a.jeu, a.note, a.texte, a.date],
    );
  }
}

// Renvoie une connexion prête : tables créées et catalogue chargé au premier appel.
export async function db(): Promise<Pool> {
  const pool = getPool();
  globalForDb.schemaPret ??= preparerSchema(pool).catch((e) => {
    globalForDb.schemaPret = undefined;
    throw e;
  });
  await globalForDb.schemaPret;
  return pool;
}
