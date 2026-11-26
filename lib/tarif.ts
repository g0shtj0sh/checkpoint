import { BOTS, DOMAINES, DUREES, JEUX, OPTIONS_JEU, REMISES_BOT, VPS, prixEuros, remise, type CleDuree } from "./catalogue";

// One price calculation for the configurators (browser) and the order (server): the server never trusts
// a price sent by the page, it recomputes it from the catalogue and these parameters.

export type Ligne = { libelle: string; valeur: string };
export type Devis = { produit: string; titre: string; lignes: Ligne[]; mensuel: number; duree: CleDuree; parametres: Record<string, string> };

const dureeValide = (d: string | undefined): CleDuree => (DUREES.some((x) => x.cle === d) ? (d as CleDuree) : "mensuel");
const libelleDuree = (d: CleDuree) => DUREES.find((x) => x.cle === d)!.libelle;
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
        { libelle: jeu.unite === "ram" ? "Mémoire" : "Joueurs", valeur: palier.libelle },
        { libelle: "Stockage", valeur: stockage.libelle },
        { libelle: "Emplacement", valeur: emplacement.libelle },
        { libelle: "Sauvegarde", valeur: sauvegarde.libelle },
        { libelle: "Durée", valeur: pct ? `${libelleDuree(duree)}, remise de ${pct} %` : libelleDuree(duree) },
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
        { libelle: "Ressources", valeur: `${palier.vcpu} vCPU, ${palier.ram} Go, ${palier.disque} Go` },
        { libelle: "Durée", valeur: pct ? `${libelleDuree(duree)}, remise de ${pct} %` : libelleDuree(duree) },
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
        { libelle: "Formule", valeur: `${f.nom} : ${f.vcpu} vCPU, ${f.ram}, ${f.disque}` },
        { libelle: "Durée", valeur: pct ? `${libelleDuree(duree)}, remise de ${pct} %` : libelleDuree(duree) },
      ],
    };
  }

  if (produit === "nom-de-domaine") {
    const ext = DOMAINES.find((d) => d[0] === p.extension) ?? DOMAINES[0];
    const nom = (p.nom ?? "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 63) || "monserveur";
    return {
      produit, titre: `Domaine ${nom}${ext[0]}`, duree: "annuel", mensuel: Math.round(ext[1] / 12),
      parametres: { nom, extension: ext[0], duree: "annuel" },
      lignes: [
        { libelle: "Domaine", valeur: `${nom}${ext[0]}` },
        { libelle: "Première année", valeur: prixEuros(ext[1]) },
        { libelle: "Renouvellement", valeur: `${prixEuros(ext[2])} par an` },
      ],
    };
  }
  return null;
}
