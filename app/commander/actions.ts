"use server";

import { redirect } from "next/navigation";
import { enregistrerDemande, trouverOffre } from "@/lib/offres";

export type EtatFormulaire = {
  erreurs?: Partial<Record<"offre" | "nom" | "email" | "message" | "general", string>>;
  valeurs?: { offre: string; nom: string; email: string; message: string };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function envoyerDemande(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const valeurs = {
    offre: String(formData.get("offre") ?? "").trim(),
    nom: String(formData.get("nom") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
  };

  // Validation côté serveur : le navigateur peut être contourné, le serveur non.
  const erreurs: EtatFormulaire["erreurs"] = {};
  if (!valeurs.offre) erreurs.offre = "Choisissez l'offre que vous voulez dans la liste.";
  if (valeurs.nom.length < 2 || valeurs.nom.length > 80) erreurs.nom = "Écrivez le nom sous lequel enregistrer la demande, de 2 à 80 caractères.";
  if (!EMAIL.test(valeurs.email) || valeurs.email.length > 120) erreurs.email = "Écrivez une adresse e-mail avec un @, comme nom@exemple.fr.";
  if (valeurs.message.length > 1000) erreurs.message = "Raccourcissez le message à 1 000 caractères.";
  if (Object.keys(erreurs).length) return { erreurs, valeurs };

  let reference: string;
  try {
    const offre = await trouverOffre(valeurs.offre);
    if (!offre) return { erreurs: { offre: "Cette offre n'existe pas." }, valeurs };
    reference = await enregistrerDemande({
      offreId: offre.id,
      nom: valeurs.nom,
      email: valeurs.email,
      message: valeurs.message,
    });
  } catch (e) {
    console.error("Demande non enregistrée :", e);
    return { erreurs: { general: "La demande n'a pas pu être enregistrée : la base ne répond pas. Réessayez dans quelques minutes." }, valeurs };
  }
  redirect(`/commander/confirmation?ref=${reference}`);
}
