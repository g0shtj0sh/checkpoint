import { connection, type NextRequest } from "next/server";
import { ACTIONS, adresse, commandesEnAttente, demanderAction, dernieresCommandes, lireJournal, lireServeur, type ActionServeur } from "@/lib/serveurs";

// État d'un serveur pour le panel (interrogé toutes les 2 s) et demandes d'action.
// Rien de sensible n'est renvoyé : la configuration est filtrée (jamais la clé de licence FiveM).

const pasDeCache = { "Cache-Control": "no-store" };

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await ctx.params;
  try {
    const s = await lireServeur(id);
    if (!s) return Response.json({ erreur: "Serveur introuvable" }, { status: 404, headers: pasDeCache });
    const [journal, commandes] = await Promise.all([lireJournal(id), dernieresCommandes(id)]);
    return Response.json({ serveur: { ...s, adresse: adresse(s.port) }, journal, commandes }, { headers: pasDeCache });
  } catch (e) {
    console.error("API serveur :", e);
    return Response.json({ erreur: "La base de données ne répond pas" }, { status: 503, headers: pasDeCache });
  }
}

// Actions possibles selon l'état courant du serveur
const PERMIS: Record<ActionServeur, string[]> = {
  demarrer: ["arrete", "erreur"],
  arreter: ["en_ligne", "demarrage"],
  redemarrer: ["en_ligne"],
  console: ["en_ligne"],
  supprimer: ["creation", "installation", "en_ligne", "demarrage", "arret", "arrete", "erreur"],
};

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await ctx.params;
  let corps: { action?: unknown; argument?: unknown };
  try {
    corps = await req.json();
  } catch {
    return Response.json({ erreur: "Requête illisible" }, { status: 400 });
  }
  const action = String(corps.action ?? "") as ActionServeur;
  if (!ACTIONS.includes(action)) return Response.json({ erreur: "Action inconnue" }, { status: 400 });
  let argument: string | null = null;
  if (action === "console") {
    argument = typeof corps.argument === "string" ? corps.argument.trim() : "";
    // une seule ligne, caractères imprimables, 200 caractères au plus
    if (!argument || argument.length > 200 || /[\u0000-\u001f\u007f]/.test(argument)) {
      return Response.json({ erreur: "Commande vide, trop longue ou avec des caractères interdits" }, { status: 400 });
    }
  }
  try {
    const s = await lireServeur(id);
    if (!s) return Response.json({ erreur: "Serveur introuvable" }, { status: 404 });
    if (s.licenceManquante && (action === "demarrer" || action === "redemarrer" || action === "console")) {
      return Response.json({ erreur: "Clé de licence FiveM manquante : ajoutez-la dans l'onglet Paramètres du serveur (gratuite sur portal.cfx.re).", code: "licence" }, { status: 409 });
    }
    if (!PERMIS[action].includes(s.statut)) return Response.json({ erreur: "Action impossible dans l'état actuel du serveur" }, { status: 409 });
    if ((await commandesEnAttente(id)) >= 5) return Response.json({ erreur: "Trop de commandes en attente : patientez quelques secondes" }, { status: 429 });
    const n = await demanderAction(id, action, argument);
    return Response.json({ id: n }, { status: 202 });
  } catch (e) {
    console.error("API serveur (action) :", e);
    return Response.json({ erreur: "La base de données ne répond pas" }, { status: 503 });
  }
}
