"use server";

import { redirect } from "next/navigation";
import { changerStatut, creerTicket, repondre } from "@/lib/support";

export type EtatTicket = { erreurs?: Partial<Record<"sujet" | "message", string>>; valeurs?: { sujet: string; message: string } };

const NUMERO = /^T-\d{4,6}$/;

export async function ouvrirTicket(_e: EtatTicket, fd: FormData): Promise<EtatTicket> {
  const valeurs = { sujet: String(fd.get("sujet") ?? "").trim(), message: String(fd.get("message") ?? "").trim() };
  const erreurs: EtatTicket["erreurs"] = {};
  if (valeurs.sujet.length < 4 || valeurs.sujet.length > 120) erreurs.sujet = "Écrivez un sujet de 4 à 120 caractères.";
  if (valeurs.message.length < 10 || valeurs.message.length > 4000) erreurs.message = "Décrivez votre demande en 10 caractères au moins.";
  if (Object.keys(erreurs).length) return { erreurs, valeurs };
  const numero = await creerTicket(valeurs.sujet, valeurs.message);
  redirect(`/espace-client/support/${numero}`);
}

export async function envoyerReponse(_e: EtatTicket, fd: FormData): Promise<EtatTicket> {
  const numero = String(fd.get("numero") ?? "");
  const message = String(fd.get("message") ?? "").trim();
  if (!NUMERO.test(numero)) redirect("/espace-client/support");
  if (message.length < 2 || message.length > 4000) return { erreurs: { message: "Écrivez votre message avant de l'envoyer." }, valeurs: { sujet: "", message } };
  await repondre(numero, message);
  redirect(`/espace-client/support/${numero}#fin`);
}

export async function basculerStatut(fd: FormData): Promise<void> {
  const numero = String(fd.get("numero") ?? "");
  const statut = fd.get("statut") === "Résolu" ? "Résolu" : "Ouvert";
  if (NUMERO.test(numero)) await changerStatut(numero, statut);
  redirect(`/espace-client/support/${numero}#fin`);
}
