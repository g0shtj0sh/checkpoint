import type { Metadata } from "next";
import { CLIENT, SERVEURS } from "@/lib/espace";
import { Profil, Resiliation, Securite } from "../interactif";

export const metadata: Metadata = { title: "Paramètres" };

export default function Parametres() {
  return (
    <>
      <header className="ec-tete">
        <div><h1>Paramètres</h1><p className="ec-sous">Votre profil, la sécurité du compte, vos données et vos abonnements.</p></div>
      </header>
      <div className="ec-grille">
        <section className="ec-carte" aria-labelledby="p-h"><div className="ec-carte__tete"><h2 id="p-h">Profil</h2></div><Profil client={CLIENT} /></section>
        <section className="ec-carte" aria-labelledby="s-h"><div className="ec-carte__tete"><h2 id="s-h">Sécurité</h2></div><Securite /></section>
        <section className="ec-carte" aria-labelledby="d-h">
          <div className="ec-carte__tete"><h2 id="d-h">Mes données</h2></div>
          <p className="ec-muted">Vous pouvez obtenir une copie de vos données ou demander leur suppression, conformément au RGPD. La réponse est donnée sous un mois.</p>
          <div className="btn-row"><span className="btn btn--secondary is-demo">Télécharger mes données</span><a className="btn btn--secondary" href="/confidentialite">Politique de confidentialité</a></div>
        </section>
        <section className="ec-carte" aria-labelledby="r-h">
          <div className="ec-carte__tete"><h2 id="r-h">Résilier un abonnement</h2></div>
          <Resiliation serveurs={SERVEURS.map((s) => ({ id: s.id, nom: s.nom, renouvellement: s.renouvellement }))} />
        </section>
      </div>
    </>
  );
}
