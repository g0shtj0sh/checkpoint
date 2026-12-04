import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { prixEuros } from "@/lib/catalogue";
import { CLIENT } from "@/lib/espace";
import { dateJour, ramEffective, tailleMo } from "@/lib/format";
import { STATUTS, activiteRecente, adresse, listerFactures, listerServeurs, quand } from "@/lib/serveurs";
import { listerTickets } from "@/lib/support";

export const metadata: Metadata = { title: "Accueil" };

async function Tableau() {
  await connection(); // lecture en base à la requête, jamais pendant le build
  let donnees;
  try {
    const [serveurs, factures, activite, tickets] = await Promise.all([listerServeurs(), listerFactures(), activiteRecente(), listerTickets()]);
    donnees = { serveurs, factures, activite, tickets };
  } catch (e) {
    console.error("Espace client indisponible :", e);
    donnees = null;
  }
  if (!donnees) return <p className="ec-muted">Votre compte est momentanément indisponible : la base de données ne répond pas.</p>;
  const { serveurs, factures, activite, tickets } = donnees;
  const enLigne = serveurs.filter((s) => s.statut === "en_ligne").length;
  const ouverts = tickets.filter((t) => t.statut === "Ouvert").length;
  // a deleted server ends its subscription: its invoices stay in the history but no longer count per month
  const abonnements = factures.filter((f) => f.actif);
  const mensuel = abonnements.reduce((t, f) => t + f.total_mensuel, 0);
  return (
    <>
      <div className="ec-tuiles ec-tuiles--3">
        <Link className="ec-tuile" href="/espace-client/serveurs"><span>Serveurs</span><b>{serveurs.length}</b><small>{enLigne} en ligne</small></Link>
        <Link className="ec-tuile" href="/espace-client/factures"><span>Abonnements</span><b>{abonnements.length ? prixEuros(mensuel) : "—"}</b><small>{abonnements.length ? "par mois au total" : "aucun abonnement en cours"}</small></Link>
        <Link className="ec-tuile" href="/espace-client/support"><span>Tickets ouverts</span><b>{ouverts}</b><small>réponse sous 24&nbsp;h</small></Link>
      </div>

      <div className="ec-grille">
        <section className="ec-carte ec-carte--large" aria-labelledby="srv-h">
          <div className="ec-carte__tete"><h2 id="srv-h">Mes serveurs</h2><Link className="link" href="/espace-client/serveurs">Tous les serveurs</Link></div>
          {serveurs.length ? serveurs.slice(0, 3).map((s) => {
            const st = STATUTS[s.statut] ?? STATUTS.erreur;
            return (
              <Link key={s.id} className="ec-serveur" href={`/espace-client/serveurs/${s.id}`}>
                <img src={`/images/jeux/${s.jeu}-paysage.jpg`} alt="" width={320} height={180} />
                <div className="ec-serveur__info">
                  <p className={`ec-etat ec-etat--${st.classe}`}><span />{st.libelle}</p>
                  <h3>{s.nom}</h3>
                  <p className="ec-mono">{adresse(s.port) ?? "Adresse : attribution en cours"}</p>
                  <div className="ec-jauges">
                    <span>Mémoire <b>{s.ram_utilisee_mo != null ? `${tailleMo(s.ram_utilisee_mo)} / ` : ""}{tailleMo(ramEffective(s.ram_mo))}</b></span>
                    <span>Joueurs <b>{s.statut === "en_ligne" ? `${s.joueurs ?? 0} / ${s.joueurs_max}` : "—"}</b></span>
                  </div>
                </div>
                <span className="ec-serveur__cta">Ouvrir le panel</span>
              </Link>
            );
          }) : (
            <div className="ec-vide">
              <p className="ec-muted">Aucun serveur pour l&apos;instant : choisissez un jeu, le serveur apparaît ici dès le paiement.</p>
              <Link className="link" href="/serveur-de-jeux">Voir les jeux disponibles</Link>
            </div>
          )}
        </section>

        <section className="ec-carte" aria-labelledby="fac-h">
          <div className="ec-carte__tete"><h2 id="fac-h">Dernières factures</h2><Link className="link" href="/espace-client/factures">Toutes les factures</Link></div>
          {factures.length ? (
            <ul className="ec-liste">
              {factures.slice(0, 3).map((f) => (
                <li key={f.facture}><span><b>{f.nom}</b><small>{f.facture} · {dateJour(f.paye_le)}</small></span><span>{prixEuros(f.total_mensuel)}<em className="ec-pastille ec-pastille--ok">Payée</em></span></li>
              ))}
            </ul>
          ) : (
            <div className="ec-vide">
              <p className="ec-muted">Aucune facture : elles apparaissent ici dès qu&apos;une commande est payée.</p>
              <Link className="link" href="/serveur-de-jeux">Choisir un jeu</Link>
            </div>
          )}
        </section>

        <section className="ec-carte" aria-labelledby="tic-h">
          <div className="ec-carte__tete"><h2 id="tic-h">Support</h2><Link className="link" href="/espace-client/support">Mes tickets</Link></div>
          {tickets.length ? (
            <ul className="ec-liste">
              {tickets.slice(0, 3).map((t) => (
                <li key={t.numero}><Link className="ec-lien-ligne" href={`/espace-client/support/${t.numero}`}><span><b>{t.sujet}</b><small>{t.numero} · {dateJour(t.cree_le)}</small></span><em className={t.statut === "Résolu" ? "ec-pastille ec-pastille--ok" : "ec-pastille ec-pastille--attente"}>{t.statut}</em></Link></li>
              ))}
            </ul>
          ) : (
            <div className="ec-vide">
              <p className="ec-muted">Aucun ticket : une question sur votre serveur ?</p>
              <Link className="link" href="/espace-client/support">Contacter le support</Link>
            </div>
          )}
        </section>

        <section className="ec-carte ec-carte--large" aria-labelledby="act-h">
          <div className="ec-carte__tete"><h2 id="act-h">Activité récente</h2></div>
          {activite.length ? (
            <ul className="ec-fil">{activite.map((a, i) => <li key={i}><span>{quand(a.quand)}</span>{a.lien ? <Link className="ec-lien" href={a.lien}>{a.texte}</Link> : a.texte}</li>)}</ul>
          ) : <p className="ec-muted">Rien pour l&apos;instant : vos commandes et vos tickets apparaîtront ici.</p>}
        </section>
      </div>
    </>
  );
}

export default function AccueilClient() {
  return (
    <>
      <header className="ec-tete">
        <div>
          <p className="ec-sur">Espace client · {CLIENT.numero}</p>
          <h1>Bonjour {CLIENT.prenom}</h1>
          <p className="ec-sous">Voici l&apos;essentiel de votre compte.</p>
        </div>
        <Link className="btn btn--primary" href="/serveur-de-jeux">Commander un serveur</Link>
      </header>
      <Suspense fallback={<p className="ec-muted" role="status">Chargement du compte…</p>}>
        <Tableau />
      </Suspense>
    </>
  );
}
