import { connection } from "next/server";
import { db } from "./db";
import { CLIENT } from "./espace";

// Support tickets of the demonstration account, kept in PostgreSQL: nothing is ever deleted,
// every message and status change stays in the conversation with its date (traceability).

export type Ticket = { numero: string; sujet: string; statut: string; serveur: string | null; cree_le: string; maj: string; messages: number; dernier: string };
export type MessageTicket = { id: number; auteur: "client" | "support" | "systeme"; nom: string; texte: string; cree_le: string };

export async function listerTickets(): Promise<Ticket[]> {
  await connection();
  const pool = await db();
  const { rows } = await pool.query(
    `SELECT t.numero, t.sujet, t.statut, t.serveur, t.cree_le,
            max(m.cree_le) AS maj, count(m.id)::int AS messages,
            (SELECT texte FROM ticket_messages WHERE numero = t.numero AND auteur <> 'systeme' ORDER BY cree_le DESC, id DESC LIMIT 1) AS dernier
       FROM tickets t LEFT JOIN ticket_messages m ON m.numero = t.numero
      WHERE t.client = $1 GROUP BY t.numero ORDER BY max(m.cree_le) DESC`,
    [CLIENT.numero],
  );
  return rows;
}

export async function lireTicket(numero: string): Promise<{ ticket: Ticket; messages: MessageTicket[] } | null> {
  await connection();
  const pool = await db();
  const t = await pool.query("SELECT numero, sujet, statut, serveur, cree_le FROM tickets WHERE numero = $1 AND client = $2", [numero, CLIENT.numero]);
  if (!t.rowCount) return null;
  const m = await pool.query("SELECT id, auteur, nom, texte, cree_le FROM ticket_messages WHERE numero = $1 ORDER BY cree_le, id", [numero]);
  return { ticket: t.rows[0], messages: m.rows };
}

const nomClient = `${CLIENT.prenom} ${CLIENT.nom}`;

export async function creerTicket(sujet: string, texte: string): Promise<string> {
  const pool = await db();
  const { rows } = await pool.query("SELECT 'T-' || nextval('tickets_numero') AS numero");
  const numero: string = rows[0].numero;
  await pool.query("INSERT INTO tickets (numero, client, sujet, statut, serveur) VALUES ($1, $2, $3, 'Ouvert', 'survie-entre-amis')", [numero, CLIENT.numero, sujet]);
  await pool.query("INSERT INTO ticket_messages (numero, auteur, nom, texte) VALUES ($1, 'client', $2, $3)", [numero, nomClient, texte]);
  await pool.query("INSERT INTO ticket_messages (numero, auteur, nom, texte, cree_le) VALUES ($1, 'systeme', 'Checkpoint', $2, now() + interval '1 second')",
    [numero, "Ticket ouvert. L'équipe répond sous 24 heures : sa réponse apparaîtra dans cette conversation."]);
  return numero;
}

export async function repondre(numero: string, texte: string): Promise<void> {
  const pool = await db();
  const t = await pool.query("SELECT statut FROM tickets WHERE numero = $1 AND client = $2", [numero, CLIENT.numero]);
  if (!t.rowCount) return;
  await pool.query("INSERT INTO ticket_messages (numero, auteur, nom, texte) VALUES ($1, 'client', $2, $3)", [numero, nomClient, texte]);
  if (t.rows[0].statut === "Résolu") {
    await pool.query("UPDATE tickets SET statut = 'Ouvert' WHERE numero = $1", [numero]);
    await pool.query("INSERT INTO ticket_messages (numero, auteur, nom, texte, cree_le) VALUES ($1, 'systeme', 'Checkpoint', 'Ticket rouvert par la réponse du client.', now() + interval '1 second')", [numero]);
  }
}

export async function changerStatut(numero: string, statut: "Ouvert" | "Résolu"): Promise<void> {
  const pool = await db();
  const r = await pool.query("UPDATE tickets SET statut = $3 WHERE numero = $1 AND client = $2 AND statut <> $3", [numero, CLIENT.numero, statut]);
  if (!r.rowCount) return;
  await pool.query("INSERT INTO ticket_messages (numero, auteur, nom, texte) VALUES ($1, 'systeme', 'Checkpoint', $2)",
    [numero, statut === "Résolu" ? "Ticket marqué comme résolu par le client." : "Ticket rouvert par le client."]);
}
