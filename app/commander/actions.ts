"use server";

import { redirect } from "next/navigation";
import { enregistrerDemande } from "@/lib/offres";
import { devis } from "@/lib/tarif";

export type EtatFormulaire = {
  erreurs?: Partial<Record<"nom" | "email" | "message" | "general", string>>;
  valeurs?: { nom: string; email: string; message: string };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function envoyerDemande(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const valeurs = {
    nom: String(formData.get("nom") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
  };

  // Validation côté serveur : le navigateur peut être contourné, le serveur non.
  const erreurs: EtatFormulaire["erreurs"] = {};
  if (valeurs.nom.length < 2 || valeurs.nom.length > 80) erreurs.nom = "Écrivez le nom sous lequel enregistrer la demande, de 2 à 80 caractères.";
  if (!EMAIL.test(valeurs.email) || valeurs.email.length > 120) erreurs.email = "Écrivez une adresse e-mail avec un @, comme nom@exemple.fr.";
  if (valeurs.message.length > 1000) erreurs.message = "Raccourcissez le message à 1 000 caractères.";
  if (Object.keys(erreurs).length) return { erreurs, valeurs };

  // the price is recomputed here from the catalogue: a price sent by the page is never trusted
  let parametres: Record<string, string> = {};
  try {
    parametres = JSON.parse(String(formData.get("parametres") ?? "{}"));
  } catch {
    parametres = {};
  }
  const d = devis(String(formData.get("produit") ?? ""), parametres);
  if (!d) return { erreurs: { general: "Cette offre n'existe pas : choisissez-la de nouveau depuis le catalogue." }, valeurs };

  let reference: string;
  try {
    reference = await enregistrerDemande({ produit: d.produit, configuration: d.parametres, totalMensuel: d.mensuel, ...valeurs });
  } catch (e) {
    console.error("Demande non enregistrée :", e);
    return { erreurs: { general: "La demande n'a pas pu être enregistrée : la base ne répond pas. Réessayez dans quelques minutes." }, valeurs };
  }
  redirect(`/commander/confirmation?ref=${reference}`);
}
