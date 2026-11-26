import { randomBytes } from "node:crypto";
import { db } from "./db";

export type Offre = {
  id: number;
  slug: string;
  nom: string;
  categorie: "jeu" | "vps";
  jeu: string | null;
  description: string;
  cpu: number;
  ram_go: number;
  stockage_go: number;
  joueurs: number | null;
  prix_centimes: number;
  mis_en_avant: boolean;
};

const COLONNES =
  "id, slug, nom, categorie, jeu, description, cpu, ram_go, stockage_go, joueurs, prix_centimes, mis_en_avant";

export async function listerOffres(): Promise<Offre[]> {
  const pool = await db();
  const { rows } = await pool.query<Offre>(
    `SELECT ${COLONNES} FROM offres WHERE actif ORDER BY categorie, prix_centimes`,
  );
  return rows;
}

export async function trouverOffre(slug: string): Promise<Offre | null> {
  const pool = await db();
  const { rows } = await pool.query<Offre>(
    `SELECT ${COLONNES} FROM offres WHERE actif AND slug = $1`,
    [slug],
  );
  return rows[0] ?? null;
}

export async function enregistrerDemande(d: {
  offreId: number;
  nom: string;
  email: string;
  message: string;
}): Promise<string> {
  const pool = await db();
  const reference = "CP-" + randomBytes(4).toString("hex").toUpperCase();
  await pool.query(
    "INSERT INTO demandes (reference, offre_id, nom, email, message) VALUES ($1, $2, $3, $4, $5)",
    [reference, d.offreId, d.nom, d.email, d.message || null],
  );
  return reference;
}

export function prix(centimes: number): string {
  return (centimes / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}
