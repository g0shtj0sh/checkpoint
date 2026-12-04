import { NBSP } from "./format";
import { BOTS, DUREES, JEUX, OPTIONS_JEU, REMISES_BOT, VPS, remise, type CleDuree } from "./catalogue";

// One price calculation for the configurators (browser) and the order (server): the server never trusts
// a price sent by the page, it recomputes it from the catalogue and these parameters.

export type Ligne = { libelle: string; valeur: string };
export type Devis = { produit: string; titre: string; lignes: Ligne[]; mensuel: number; duree: CleDuree; parametres: Record<string, string> };

const dureeValide = (d: string | undefined): CleDuree => (DUREES.some((x) => x.cle === d) ? (d as CleDuree) : "mensuel");
const libelleDuree = (d: CleDuree) => DUREES.find((x) => x.cle === d)!.libelle.replace(" ", NBSP);
const dureeEtRemise = (d: CleDuree, pct: number) => (pct ? `${libelleDuree(d)}, remise de ${pct}${NBSP}%` : libelleDuree(d));

/** Page du produit où l'on peut modifier la configuration (les configurateurs ne lisent pas l'URL : on y revient, sans les choix) */
export function pageProduit(produit: string): string {
  if (produit.startsWith("jeu-")) return `/jeux/${produit.slice(4)}`;
  if (produit.startsWith("vps-")) return `/vps/${produit.slice(4)}`;
  if (produit === "bot-discord") return "/bot-discord";
  return "/offres";
}

/** Durée d'engagement en mois d'un devis (1, 3, 6 ou 12) */
export const moisDuree = (d: CleDuree) => DUREES.find((x) => x.cle === d)!.mois;

/** Remise en % appliquée par la durée choisie (0 pour un mois) */
export function remiseDevis(produit: string, d: CleDuree): number {
  if (produit.startsWith("jeu-")) return remise(JEUX.find((j) => `jeu-${j.slug}` === produit)?.remises ?? { trimestriel: 0, semestriel: 0, annuel: 0 }, d);
  if (produit.startsWith("vps-")) return remise(VPS.find((v) => `vps-${v.slug}` === produit)?.remises ?? { trimestriel: 0, semestriel: 0, annuel: 0 }, d);
  return remise(REMISES_BOT, d);
}
const appliquer = (prix: number, pct: number) => Math.round((prix * (100 - pct)) / 100);

export function devis(produit: string, p: Record<string, string | undefined>): Devis | null {
  const duree = dureeValide(p.duree);

  if (produit.startsWith("jeu-")) {
    const jeu = JEUX.find((j) => `jeu-${j.slug}` === produit && !j.bientot);
    if (!jeu) return null;
    const palier = jeu.paliers.find((x) => String(x.valeur) === p.palier) ?? jeu.paliers[0];
    const stockage = OPTIONS_JEU.stockage.find((x) => x.libelle === p.stockage) ?? OPTIONS_JEU.stockage[0];
    const emplacement = OPTIONS_JEU.emplacement.find((x) => x.libelle === p.emplacement) ?? OPTIONS_JEU.emplacement[0];
    const sauvegarde = OPTIONS_JEU.sauvegarde.find((x) => x.libelle === p.sauvegarde) ?? OPTIONS_JEU.sauvegarde[0];
    const base = palier.prix + stockage.prix + emplacement.prix + sauvegarde.prix;
    const pct = remise(jeu.remises, duree);
    return {
      produit, titre: `Serveur ${jeu.nom}`, duree,
      mensuel: appliquer(base, pct),
      parametres: { palier: String(palier.valeur), stockage: stockage.libelle, emplacement: emplacement.libelle, sauvegarde: sauvegarde.libelle, duree },
      lignes: [
        { libelle: jeu.unite === "ram" ? "Mémoire" : "Joueurs", valeur: jeu.unite === "ram" ? palier.libelle : `${palier.valeur}${NBSP}joueurs` },
        { libelle: "Stockage", valeur: stockage.libelle },
        { libelle: "Emplacement", valeur: emplacement.libelle },
        { libelle: "Sauvegarde", valeur: sauvegarde.libelle },
        { libelle: "Durée", valeur: dureeEtRemise(duree, pct) },
      ],
    };
  }

  if (produit.startsWith("vps-")) {
    const g = VPS.find((v) => `vps-${v.slug}` === produit);
    if (!g) return null;
    const gamme = p.gamme === "amd" ? "amd" : "intel";
    const liste = gamme === "amd" ? g.amd : g.intel;
    const palier = liste.find((x) => x.nom === p.palier) ?? liste[0];
    const pct = remise(g.remises, duree);
    return {
      produit, titre: `${g.nom} ${palier.nom}`, duree,
      mensuel: appliquer(palier.prix, pct),
      parametres: { gamme, palier: palier.nom, duree },
      lignes: [
        { libelle: "Gamme", valeur: gamme === "amd" ? "Premium AMD Ryzen 9 7950X3D" : "Classique Intel Xeon Gold" },
        { libelle: "Ressources", valeur: `${palier.vcpu}${NBSP}vCPU · ${palier.ram}${NBSP}Go de RAM · ${palier.disque}${NBSP}Go de disque` },
        { libelle: "Durée", valeur: dureeEtRemise(duree, pct) },
      ],
    };
  }

  if (produit === "bot-discord") {
    const f = BOTS.find((x) => x.nom === p.formule) ?? BOTS[0];
    const pct = remise(REMISES_BOT, duree);
    return {
      produit, titre: `Bot Discord ${f.nom}`, duree, mensuel: appliquer(f.prix, pct),
      parametres: { formule: f.nom, duree },
      lignes: [
        { libelle: "Formule", valeur: f.nom },
        { libelle: "Ressources", valeur: `${f.vcpu}${NBSP}vCPU · ${f.ram === "illimitée" ? "RAM illimitée" : `${f.ram.replace(" ", NBSP)} de RAM`} · ${f.disque.replace(" ", NBSP)} de disque` },
        { libelle: "Durée", valeur: dureeEtRemise(duree, pct) },
      ],
    };
  }

  return null;
}
