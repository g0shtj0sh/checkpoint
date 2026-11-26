import { randomBytes } from "node:crypto";
import { connection } from "next/server";
import { db } from "./db";
import type { Avis, GammeVps, Jeu } from "./catalogue";

// Every read waits for a request (never runs during the build) and goes to PostgreSQL.

export type Bot = { formules: { nom: string; vcpu: number; ram: string; disque: string; bases: number; prix: number; populaire?: boolean }[]; remises: Jeu["remises"] };

async function lire<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  await connection();
  const pool = await db();
  const { rows } = await pool.query(sql, params);
  return rows as T[];
}

export async function listerJeux(): Promise<Jeu[]> {
  const rows = await lire<{ donnees: Jeu }>("SELECT donnees FROM produits WHERE categorie = 'jeu' ORDER BY bientot, ordre");
  return rows.map((r) => r.donnees);
}

export async function trouverJeu(slug: string): Promise<Jeu | null> {
  const rows = await lire<{ donnees: Jeu }>("SELECT donnees FROM produits WHERE categorie = 'jeu' AND slug = $1", [slug]);
  return rows[0]?.donnees ?? null;
}

export async function listerVps(): Promise<GammeVps[]> {
  const rows = await lire<{ donnees: GammeVps }>("SELECT donnees FROM produits WHERE categorie = 'vps' ORDER BY ordre");
  return rows.map((r) => r.donnees);
}

export async function trouverVps(slug: string): Promise<GammeVps | null> {
  const rows = await lire<{ donnees: GammeVps }>("SELECT donnees FROM produits WHERE slug = $1", [`vps-${slug}`]);
  return rows[0]?.donnees ?? null;
}

export async function lireBot(): Promise<Bot> {
  const rows = await lire<{ donnees: Bot }>("SELECT donnees FROM produits WHERE slug = 'bot-discord'");
  return rows[0].donnees;
}

export async function lireDomaines(): Promise<[string, number, number][]> {
  const rows = await lire<{ donnees: { extensions: [string, number, number][] } }>("SELECT donnees FROM produits WHERE slug = 'nom-de-domaine'");
  return rows[0].donnees.extensions;
}

export async function listerAvis(jeu?: string): Promise<Avis[]> {
  const rows = await lire<{ auteur: string; jeu: string | null; note: number; texte: string; publie: Date }>(
    jeu
      ? "SELECT auteur, jeu, note, texte, publie FROM avis WHERE jeu = $1 OR jeu IS NULL ORDER BY (jeu IS NULL), publie DESC LIMIT 6"
      : "SELECT auteur, jeu, note, texte, publie FROM avis ORDER BY publie DESC LIMIT 9",
    jeu ? [jeu] : [],
  );
  return rows.map((r) => ({ auteur: r.auteur, jeu: r.jeu, note: r.note, texte: r.texte, date: new Date(r.publie).toISOString().slice(0, 10) }));
}

export async function enregistrerDemande(d: {
  produit: string;
  configuration: Record<string, string>;
  totalMensuel: number;
  nom: string;
  email: string;
  message: string;
}): Promise<string> {
  const pool = await db();
  const reference = "CP-" + randomBytes(4).toString("hex").toUpperCase();
  await pool.query(
    "INSERT INTO demandes (reference, produit, configuration, total_mensuel, nom, email, message) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [reference, d.produit, JSON.stringify(d.configuration), d.totalMensuel, d.nom, d.email, d.message || null],
  );
  return reference;
}
