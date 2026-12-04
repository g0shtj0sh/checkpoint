import Link from "next/link";
import { NBSP } from "@/lib/format";
import { moisDuree, pageProduit, remiseDevis } from "@/lib/tarif";
import type { CleDuree } from "@/lib/catalogue";

const ETAPES = ["Configuration", "Coordonnées", "Paiement", "Confirmation"];

/** Indicateur d'étapes du tunnel : `actuelle` va de 1 (configuration, sur la page du produit) à 4 (confirmation) */
export function Etapes({ actuelle }: { actuelle: 1 | 2 | 3 | 4 }) {
  return (
    <ol className="cmd-etapes" aria-label="Étapes de la commande">
      {ETAPES.map((nom, i) => {
        const n = i + 1;
        const fait = n < actuelle || actuelle === 4;
        return (
          <li key={nom} className={fait ? "is-fait" : undefined} aria-current={n === actuelle && actuelle !== 4 ? "step" : undefined}>
            <span className="cmd-etapes__n" aria-hidden="true">
              {fait ? <svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg> : n}
            </span>
            <span className="cmd-etapes__t">{nom}{fait && <span className="cmd-vh"> (terminée)</span>}</span>
          </li>
        );
      })}
    </ol>
  );
}

const CHOIX = ["palier", "stockage", "emplacement", "sauvegarde", "duree", "gamme", "formule"];

/** Retour à la page du produit, avec les choix déjà faits (repris par le configurateur) et défilement jusqu'à lui */
export function LienModifier({ produit, parametres }: { produit: string; parametres: Record<string, string> }) {
  const ancre = produit.startsWith("jeu-") ? "configurer" : produit.startsWith("vps-") ? "offres" : produit === "bot-discord" ? "formules" : "";
  // seuls les choix du configurateur partent dans l'adresse (jamais la clé de licence FiveM ni le nom du serveur)
  const choix = Object.fromEntries(Object.entries(parametres).filter(([k]) => CHOIX.includes(k)));
  const href = `${pageProduit(produit)}?${new URLSearchParams(choix)}${ancre ? `#${ancre}` : ""}`;
  return <Link className="cmd-retour" href={href}>← Modifier ma configuration</Link>;
}

/** Ce que l'on paie aujourd'hui : le montant de la facture (une mensualité) et ce qui est vrai pour la durée choisie */
export function TotalAujourdhui({ produit, duree, montant }: { produit: string; duree: CleDuree; montant: string }) {
  const mois = moisDuree(duree);
  const pct = remiseDevis(produit, duree);
  return (
    <div className="cmd-total">
      <span className="cmd-total__lib">Total aujourd&apos;hui</span>
      <p className="recap__prix">{montant} <small>TTC</small></p>
      <p className="cmd-total__note">
        {mois === 1
          ? `Correspond au premier mois, sans engagement. Le même montant est ensuite facturé au début de chaque mois.`
          : `Correspond à une mensualité, remise de ${pct}${NBSP}% comprise, pour un engagement de ${mois}${NBSP}mois. Les mensualités suivantes sont facturées au même montant, au début de chaque période.`}
        {" "}Dans cette démonstration, rien n&apos;est réellement débité.
      </p>
    </div>
  );
}
