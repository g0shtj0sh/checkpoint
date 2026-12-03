"use server";

import { redirect } from "next/navigation";
import { enregistrerDemande, lireDemande, marquerPayee } from "@/lib/offres";
import { JEUX_SERVEUR, creerServeur, estJeuServeur } from "@/lib/serveurs";
import { devis } from "@/lib/tarif";

export type EtatFormulaire = {
  erreurs?: Partial<Record<"nom" | "email" | "message" | "nomServeur" | "licence" | "cgv" | "execution" | "general", string>>;
  valeurs?: { nom: string; email: string; message: string; nomServeur: string };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NOM_SERVEUR = /^[\p{L}\p{N}][\p{L}\p{N} '’_-]{2,39}$/u;
// clé Cfx.re : format actuel « cfxk_… » ou ancien format de 32 caractères alphanumériques
const LICENCE_CFX = /^(cfxk_[A-Za-z0-9_-]{10,100}|[A-Za-z0-9]{32})$/;

export async function envoyerDemande(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const valeurs = {
    nom: String(formData.get("nom") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
    nomServeur: String(formData.get("nomServeur") ?? "").trim(),
  };
  const produit = String(formData.get("produit") ?? "");
  // la clé n'est jamais renvoyée au navigateur, même en cas d'erreur
  const licence = String(formData.get("licence") ?? "").trim();

  // Validation côté serveur : le navigateur peut être contourné, le serveur non.
  const erreurs: EtatFormulaire["erreurs"] = {};
  if (valeurs.nom.length < 2 || valeurs.nom.length > 80) erreurs.nom = "Écrivez le nom sous lequel enregistrer la demande, de 2 à 80 caractères.";
  if (!EMAIL.test(valeurs.email) || valeurs.email.length > 120) erreurs.email = "Écrivez une adresse e-mail avec un @, comme nom@exemple.fr.";
  if (valeurs.message.length > 1000) erreurs.message = "Raccourcissez le message à 1 000 caractères.";
  // consumer law: the terms are accepted, and the immediate start is asked for (L221-28 1° du Code de la consommation)
  if (valeurs.nomServeur && !NOM_SERVEUR.test(valeurs.nomServeur)) erreurs.nomServeur = "De 3 à 40 caractères : lettres, chiffres, espaces, tirets, apostrophes.";
  // clé facultative à la commande : elle peut être ajoutée plus tard dans Paramètres du panel
  if (produit === "jeu-fivem" && licence && !LICENCE_CFX.test(licence)) erreurs.licence = "Cette clé ne ressemble pas à une clé Cfx.re (elle commence par cfxk_). Laissez vide pour l'ajouter plus tard.";
  if (formData.get("cgv") !== "on") erreurs.cgv = "Acceptez les conditions générales de vente pour commander.";
  if (formData.get("execution") !== "on") erreurs.execution = "Le serveur démarre tout de suite : confirmez la demande d'exécution immédiate.";
  if (Object.keys(erreurs).length) return { erreurs, valeurs };

  // the price is recomputed here from the catalogue: a price sent by the page is never trusted
  let parametres: Record<string, string> = {};
  try {
    parametres = JSON.parse(String(formData.get("parametres") ?? "{}"));
  } catch {
    parametres = {};
  }
  const d = devis(produit, parametres);
  if (!d) return { erreurs: { general: "Cette offre n'existe pas : choisissez-la de nouveau depuis le catalogue." }, valeurs };

  let reference: string;
  try {
    const configuration: Record<string, string> = { ...d.parametres };
    if (valeurs.nomServeur) configuration.nom_serveur = valeurs.nomServeur;
    if (d.produit === "jeu-fivem" && licence) configuration.licence = licence;
    reference = await enregistrerDemande({ produit: d.produit, configuration, totalMensuel: d.mensuel, nom: valeurs.nom, email: valeurs.email, message: valeurs.message });
  } catch (e) {
    console.error("Demande non enregistrée :", e);
    return { erreurs: { general: "La demande n'a pas pu être enregistrée : la base ne répond pas. Réessayez dans quelques minutes." }, valeurs };
  }
  redirect(`/commander/paiement?ref=${reference}`);
}

const MOYENS = ["Carte bancaire", "Apple Pay", "Google Pay"];

// The simulated payment: the chosen method is recorded, nothing is charged and no card data is received
export async function payer(formData: FormData): Promise<void> {
  const reference = String(formData.get("reference") ?? "");
  const moyen = String(formData.get("moyen") ?? "");
  if (!/^CP-[0-9A-F]{8}$/.test(reference) || !MOYENS.includes(moyen)) redirect("/commander");
  const facture = await marquerPayee(reference, moyen);
  if (facture) {
    // commande tout juste payée : si c'est un serveur de jeu, sa ligne est créée pour le provisionneur
    const d = await lireDemande(reference);
    const jeu = d?.produit.replace(/^jeu-/, "") ?? "";
    if (d && d.produit.startsWith("jeu-") && estJeuServeur(jeu)) {
      try {
        await creerServeur({ jeu, commande: reference, nom: d.configuration.nom_serveur || `Serveur ${JEUX_SERVEUR[jeu].nom}`, configuration: d.configuration });
      } catch (e) {
        console.error("Serveur non créé pour", reference, e);
      }
    }
  }
  redirect(`/commander/confirmation?ref=${reference}`);
}
