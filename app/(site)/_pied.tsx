"use client";

import { usePathname } from "next/navigation";
import { JEUX, PRIX_MIN_BOT, PRIX_MIN_JEU, PRIX_MIN_VPS, nbsp } from "@/lib/catalogue";

// The footer's closing block follows the page: the games' pages invite to configure that game, the VPS pages
// to the VPS, the bot page to its plans; elsewhere a neutral "Voir les offres" with the three families.
// The order tunnel (/commander...) shows a reduced footer: the legal links only.
// The drawn arrow of the buttons (the same as app/_ui.tsx: that file reads the database, so a client component cannot import it)
const Fleche = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

type Appel = { titre: string; texte: string; bouton: string; href: string; autres: [string, string][] };

const TROIS: [string, string][] = [["Serveurs de jeux", "/serveur-de-jeux"], ["VPS", "/vps"], ["Bot Discord", "/bot-discord"]];

function appel(chemin: string): Appel {
  if (chemin.startsWith("/jeux/")) {
    const jeu = JEUX.find((j) => j.slug === chemin.split("/")[2]);
    if (jeu) return { titre: `Prêt à lancer votre serveur ${jeu.nom}`, texte: `Livré en 60 secondes, sans engagement, à partir de ${PRIX_MIN_JEU} par mois.`, bouton: "Configurer mon serveur", href: "#configurer", autres: [["Tous les jeux", "/serveur-de-jeux"]] };
  }
  if (chemin.startsWith("/vps")) return { titre: "Prêt à lancer votre VPS", texte: `Livré en 60 secondes, sans engagement, à partir de ${PRIX_MIN_VPS} par mois.`, bouton: "Voir les VPS", href: "/vps", autres: [["Serveurs de jeux", "/serveur-de-jeux"], ["Bot Discord", "/bot-discord"]] };
  if (chemin.startsWith("/bot-discord")) return { titre: "Prêt à héberger votre bot", texte: `Il reste en ligne jour et nuit, à partir de ${PRIX_MIN_BOT} par mois.`, bouton: "Choisir une formule", href: "#formules", autres: [["Serveurs de jeux", "/serveur-de-jeux"], ["VPS", "/vps"]] };
  return { titre: "Prêt à lancer votre serveur", texte: `Livré en 60 secondes, sans engagement : un serveur de jeu dès ${PRIX_MIN_JEU}, un VPS dès ${PRIX_MIN_VPS} ou un bot Discord dès ${PRIX_MIN_BOT} par mois.`, bouton: "Voir les offres", href: "/serveur-de-jeux", autres: TROIS.slice(1) };
}

function AppelPied({ chemin }: { chemin: string }) {
  const a = appel(chemin);
  return (
    <div className="closing__cta close--word">
      <div className="section-head--split">
        <div>
          <h2 id="close-h">{a.titre}</h2>
          <p className="t-lead">{nbsp(a.texte)}</p>
        </div>
        <div className="closing__actions">
          <a className="btn btn--primary" href={a.href}>{a.bouton}<Fleche /></a>
          {a.autres.map(([nom, href]) => <a key={href} className="link" href={href}>{nom}</a>)}
        </div>
      </div>
      <p className="close__word" aria-hidden="true">Checkpoint</p>
    </div>
  );
}

function Cadre({ children, chemin }: { children: React.ReactNode; chemin: string }) {
  return (
    <footer className="footer closing footer--dark ground-inverse" id="contact" aria-label="Pied de page">
      <div className="wrap">
        <AppelPied chemin={chemin} />
        {children}
      </div>
    </footer>
  );
}

// What the shell shows while the path is not known yet (a page with a dynamic segment): the neutral closing block
export function PiedParDefaut({ liens }: { liens: React.ReactNode }) {
  return <Cadre chemin="/">{liens}</Cadre>;
}

// In the tunnel (/commander...) the footer shrinks to its legal links; elsewhere the closing block follows the page
export function Pied({ liens, reduit }: { liens: React.ReactNode; reduit: React.ReactNode }) {
  const chemin = usePathname() ?? "/";
  if (chemin.startsWith("/commander")) {
    return <footer className="footer footer--dark ground-inverse footer--reduit" aria-label="Pied de page"><div className="wrap">{reduit}</div></footer>;
  }
  return <Cadre chemin={chemin}>{liens}</Cadre>;
}
