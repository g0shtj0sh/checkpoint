import { connection, type NextRequest } from "next/server";
import { appeler, OPERATIONS, TELECHARGEMENTS } from "@/lib/provisionneur";
import { ID_SERVEUR, lireServeur } from "@/lib/serveurs";

// Outils du panel (fichiers, sauvegardes, réglages du jeu, extensions, joueurs, tâches) : le site vérifie que
// le serveur appartient au compte puis relaie la demande à l'API interne du provisionneur.

type Ctx = { params: Promise<{ id: string; op: string[] }> };

async function verifier(ctx: Ctx, liste: Set<string>) {
  await connection();
  const { id, op } = await ctx.params;
  const operation = op.join("/");
  if (!ID_SERVEUR.test(id) || !liste.has(operation)) return { erreur: Response.json({ erreur: "Opération inconnue" }, { status: 404 }) };
  const s = await lireServeur(id); // ne renvoie que les serveurs du compte connecté
  if (!s || s.statut === "supprime") return { erreur: Response.json({ erreur: "Serveur introuvable" }, { status: 404 }) };
  return { id, operation };
}

const indisponible = () => Response.json({ erreur: "Le serveur d'hébergement ne répond pas, réessayez dans un instant." }, { status: 503 });

export async function POST(req: NextRequest, ctx: Ctx) {
  const v = await verifier(ctx, OPERATIONS);
  if ("erreur" in v) return v.erreur;
  try {
    const r = await appeler(v.id, v.operation, { method: "POST", corps: await req.text() });
    return new Response(r.body, { status: r.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Outils du panel :", e);
    return indisponible();
  }
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const v = await verifier(ctx, TELECHARGEMENTS);
  if ("erreur" in v) return v.erreur;
  try {
    const r = await appeler(v.id, v.operation, { method: "GET", query: req.nextUrl.searchParams.toString() });
    const h = new Headers({ "Cache-Control": "no-store" });
    for (const k of ["Content-Type", "Content-Length", "Content-Disposition"]) { const x = r.headers.get(k); if (x) h.set(k, x); }
    return new Response(r.body, { status: r.status, headers: h });
  } catch (e) {
    console.error("Téléchargement :", e);
    return indisponible();
  }
}
