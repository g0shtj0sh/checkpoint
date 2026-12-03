import { db } from "./db";

// Relais vers l'API interne du provisionneur (fichiers, sauvegardes, réglages, extensions, tâches).
// Elle n'écoute que sur le réseau Docker de Dokploy ; sa clé est générée par le provisionneur et rangée
// en base (table cle_interne) : ni le code ni Dokploy ne la contiennent.

const URL_PROV = process.env.PROVISIONNEUR_URL ?? "http://checkpoint-provisionneur:9106";

// opérations que le panel peut demander, et rien d'autre
export const OPERATIONS = new Set([
  "fichiers/liste", "fichiers/lire", "fichiers/ecrire", "fichiers/dossier", "fichiers/renommer", "fichiers/supprimer",
  "fichiers/televerser", "fichiers/archiver", "fichiers/extraire",
  "sauvegardes/liste", "sauvegardes/creer", "sauvegardes/restaurer", "sauvegardes/supprimer",
  "reglages/lire", "reglages/ecrire",
  "minecraft/joueurs", "minecraft/extensions", "minecraft/recherche", "minecraft/installer", "minecraft/basculer",
  "minecraft/versions", "minecraft/changer",
  "workshop/collection", "workshop/objets", "fivem/licence",
  "taches/liste", "taches/creer", "taches/modifier",
]);
export const TELECHARGEMENTS = new Set(["fichiers/telecharger", "sauvegardes/telecharger"]);

const g = globalThis as unknown as { cleProv?: string };

async function cle(): Promise<string> {
  if (g.cleProv) return g.cleProv;
  const pool = await db();
  const { rows } = await pool.query("SELECT valeur FROM cle_interne WHERE nom = 'provisionneur'");
  if (!rows[0]) throw new Error("Clé interne absente : le provisionneur n'a pas encore démarré");
  g.cleProv = rows[0].valeur as string;
  return g.cleProv;
}

export async function appeler(id: string, op: string, init: { method: "GET" | "POST"; corps?: string; query?: string }) {
  const url = `${URL_PROV}/api/${id}/${op}${init.query ? `?${init.query}` : ""}`;
  const envoi = async () => fetch(url, {
    method: init.method,
    headers: { "X-Cle": await cle(), "Content-Type": "application/json" },
    body: init.method === "POST" ? init.corps ?? "{}" : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(120_000),
  });
  let r = await envoi();
  if (r.status === 401) { g.cleProv = undefined; r = await envoi(); } // clé renouvelée côté provisionneur
  return r;
}
