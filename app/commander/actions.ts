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
  if (!valeurs.offre) erreurs.offre = "Choisissez une offre.";
  if (valeurs.nom.length < 2 || valeurs.nom.length > 80) erreurs.nom = "Indiquez un nom de 2 à 80 caractères.";
  if (!EMAIL.test(valeurs.email) || valeurs.email.length > 120) erreurs.email = "Indiquez une adresse e-mail valide.";
  if (valeurs.message.length > 1000) erreurs.message = "1 000 caractères au maximum.";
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
    return { erreurs: { general: "Le service est momentanément indisponible. Réessayez plus tard." }, valeurs };
  }
  redirect(`/commander/confirmation?ref=${reference}`);
}
