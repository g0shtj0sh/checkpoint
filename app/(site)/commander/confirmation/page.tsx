import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prixEuros } from "@/lib/catalogue";
import { lireDemande } from "@/lib/offres";
import { serveurDeCommande } from "@/lib/serveurs";
import { Etapes } from "../_etapes";

export const metadata: Metadata = { title: "Commande confirmée" };

const SUITE_JEU = [
  { titre: "Votre serveur est préparé", texte: "Création et installation du jeu : cela prend quelques minutes. Vous suivez l'avancement en direct dans le panel du serveur." },
  { titre: "Récupérez l'adresse à donner à vos joueurs", texte: "Elle s'affiche dans votre espace client, sur la fiche du serveur, dès qu'elle est attribuée." },
  { titre: "Retrouvez votre facture", texte: "Elle est dans la rubrique Factures de votre espace client." },
];

async function Confirmation({ searchParams }: { searchParams: Promise<{ ref?: string | string[] }> }) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && /^CP-[0-9A-F]{8}$/.test(ref) ? ref : null;
  const d = reference ? await lireDemande(reference) : null;
  if (!d || d.statut !== "payee") {
    return (
      <div className="section-head">
        <h1>Commande en attente de paiement</h1>
        <p>Cette commande n&apos;est pas encore réglée.</p>
        {d && <div className="btn-row"><Link className="btn btn--primary" href={`/commander/paiement?ref=${d.reference}`}>Payer la commande</Link></div>}
      </div>
    );
  }
  const estJeu = d.produit.startsWith("jeu-");
  const serveur = estJeu ? await serveurDeCommande(d.reference) : null;
  // jeu sans serveur : la création automatique a échoué ; VPS et bot Discord : aucun serveur n'est créé par le paiement
  const suite = serveur
    ? SUITE_JEU
    : estJeu
      ? [
          { titre: "Votre paiement est enregistré", texte: "Le serveur n'a pas pu être créé automatiquement. Ouvrez un ticket au support en indiquant la référence de la commande : l'équipe s'en occupe." },
          { titre: "Suivez votre demande par ticket", texte: `Citez la référence ${d.reference} dans votre message.` },
          { titre: "Votre facture", texte: `La facture ${d.facture} est enregistrée ; elle apparaîtra dans votre espace client avec le serveur.` },
        ]
      : [
          { titre: "Votre demande est enregistrée", texte: `La commande ${d.reference} est payée. Citez cette référence dans vos échanges avec l'équipe.` },
          { titre: "Livraison manuelle par l'équipe", texte: "Ce produit n'est pas créé automatiquement : l'équipe le prépare à la main, et le suivi se fait par ticket dans l'espace client (rubrique Support)." },
          { titre: "Gardez votre numéro de facture", texte: `Votre facture porte le numéro ${d.facture}. Les factures de ce produit ne sont pas encore listées dans la rubrique Factures de l'espace client.` },
        ];
  return (
    <>
      <Etapes actuelle={4} />
      <div className="grid grid--top">
        <div className="span-5 stack-6">
          <div className="section-head">
            <h1>Commande confirmée</h1>
            <p>Paiement de {prixEuros(d.total_mensuel)} accepté ({d.moyen_paiement}). Projet de démonstration : rien n&apos;a été débité et aucun e-mail n&apos;est envoyé.</p>
          </div>
          <div className="stack-6">
            <h2 className="t-card">Et après ?</h2>
            <ol className="cmd-apres">
              {suite.map((e, i) => (
                <li key={e.titre}><span className="cmd-apres__n" aria-hidden="true">{i + 1}</span><span><b>{e.titre}</b><p>{e.texte}</p></span></li>
              ))}
            </ol>
          </div>
          <div className="btn-row">
            {serveur ? (
              <>
                <Link className="btn btn--primary" href={`/espace-client/serveurs/${serveur}`}>Voir mon serveur</Link>
                <Link className="btn btn--secondary" href="/espace-client/factures">Voir ma facture</Link>
              </>
            ) : (
              <>
                <Link className="btn btn--primary" href="/espace-client/support">Ouvrir un ticket</Link>
                <Link className="btn btn--secondary" href="/espace-client">Aller à mon espace client</Link>
              </>
            )}
          </div>
        </div>
        <div className="span-6 start-7">
          <ul className="rows rows--spec cmd-recap">
            <li><span className="rows__name">Commande</span><span className="rows__value">{d.reference}</span></li>
            <li><span className="rows__name">Facture</span><span className="rows__value">{d.facture}</span></li>
            <li><span className="rows__name">Montant</span><span className="rows__value">{prixEuros(d.total_mensuel)} TTC par mois</span></li>
            <li><span className="rows__name">Moyen de paiement</span><span className="rows__value">{d.moyen_paiement}</span></li>
            <li><span className="rows__name">E-mail indiqué</span><span className="rows__value">{d.email}</span></li>
          </ul>
        </div>
      </div>
    </>
  );
}

export default function PageConfirmation({ searchParams }: PageProps<"/commander/confirmation">) {
  return (
    <main id="top">
      <section className="section" aria-label="Confirmation">
        <div className="wrap">
          <Suspense fallback={<p className="t-small muted" role="status">Chargement…</p>}>
            <Confirmation searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
