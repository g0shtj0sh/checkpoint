import { connection } from "next/server";
import { db } from "@/lib/db";
import pkg from "../../../package.json";

// Point de contrôle pour la supervision : 200 si le site et la base répondent, 503 sinon.
export async function GET() {
  await connection();
  try {
    const pool = await db();
    await pool.query("SELECT 1");
    return Response.json({ statut: "ok", base: "ok", version: pkg.version });
  } catch {
    return Response.json({ statut: "degrade", base: "injoignable", version: pkg.version }, { status: 503 });
  }
}
