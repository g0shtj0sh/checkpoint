import { randomBytes } from "node:crypto";
import { CLIENT } from "./espace";
import { connection } from "next/server";
import { db } from "./db";
import { sujetsAvis, type Avis, type GammeVps, type Jeu } from "./catalogue";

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

// Reviews, newest first. With a subject ("jeu:minecraft", "vps" or "bot") only the reviews about it are returned:
// a FiveM review has no place on the VPS page.
export async function listerAvis(sujet?: string): Promise<Avis[]> {
  const rows = await lire<{ auteur: string; jeu: string | null; note: number; texte: string; publie: Date }>(
    "SELECT auteur, jeu, note, texte, publie FROM avis ORDER BY publie DESC LIMIT 30",
  );
  const avis = rows.map((r) => ({ auteur: r.auteur, jeu: r.jeu, note: r.note, texte: r.texte, date: new Date(r.publie).toISOString().slice(0, 10) }));
  return (sujet ? avis.filter((a) => sujetsAvis(a).includes(sujet)) : avis).slice(0, 9);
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
  // the customer accepted the terms and asked for immediate execution (box ticked, checked by the action)
  await pool.query(
    `INSERT INTO demandes (reference, produit, configuration, total_mensuel, nom, email, message, statut, cgv_acceptees_le, execution_immediate, client)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'en_attente_paiement', now(), true, $8)`,
    [reference, d.produit, JSON.stringify(d.configuration), d.totalMensuel, d.nom, d.email, d.message || null, CLIENT.numero],
  );
  return reference;
}

export type Demande = { reference: string; produit: string; configuration: Record<string, string>; total_mensuel: number; nom: string; email: string; statut: string; moyen_paiement: string | null; paye_le: string | null; facture: string | null };

export async function lireDemande(reference: string): Promise<Demande | null> {
  const rows = await lire<Demande>(
    "SELECT reference, produit, configuration, total_mensuel, nom, email, statut, moyen_paiement, paye_le, facture FROM demandes WHERE reference = $1",
    [reference],
  );
  return rows[0] ?? null;
}

// Simulated payment: no card data is received or stored; the order is only marked as paid
export async function marquerPayee(reference: string, moyen: string): Promise<string | null> {
  const pool = await db();
  const facture = "F-2026-" + randomBytes(3).toString("hex").toUpperCase();
  const r = await pool.query(
    "UPDATE demandes SET statut = 'payee', moyen_paiement = $2, paye_le = now(), facture = $3 WHERE reference = $1 AND statut = 'en_attente_paiement' RETURNING facture",
    [reference, moyen, facture],
  );
  return r.rows[0]?.facture ?? null;
}
