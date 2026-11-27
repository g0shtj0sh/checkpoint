import type { Metadata } from "next";
import { prixEuros } from "@/lib/catalogue";
import { ACTIVITE, CLIENT, FACTURES, SERVEURS, TICKETS, dateCourte } from "@/lib/espace";

export const metadata: Metadata = { title: "Accueil" };

export default function AccueilClient() {
  const prochaine = FACTURES.find((f) => f.statut === "À venir");
  const ouverts = TICKETS.filter((t) => t.statut === "Ouvert").length;
  const s = SERVEURS[0];
  return (
    <>
      <header className="ec-tete">
        <div>
          <p className="ec-sur">Espace client · {CLIENT.numero}</p>
          <h1>Bonjour {CLIENT.prenom}</h1>
          <p className="ec-sous">Votre serveur tourne normalement. Voici l&apos;essentiel de votre compte.</p>
        </div>
        <a className="btn btn--primary" href="/serveur-de-jeux">Commander un serveur</a>
      </header>

      <div className="ec-tuiles">
        <a className="ec-tuile" href="/espace-client/serveurs"><span>Serveurs actifs</span><b>{SERVEURS.length}</b><small>1 en ligne</small></a>
        <a className="ec-tuile" href="/espace-client/factures"><span>Prochaine facture</span><b>{prochaine ? prixEuros(prochaine.montant) : "—"}</b><small>{prochaine ? `le ${dateCourte(prochaine.date)}` : "aucune"}</small></a>
        <a className="ec-tuile" href="/espace-client/support"><span>Tickets ouverts</span><b>{ouverts}</b><small>réponse sous 24 h</small></a>
        <div className="ec-tuile"><span>Client depuis</span><b>{new Date(CLIENT.depuis).toLocaleDateString("fr-FR", { month: "short", year: "numeric" })}</b><small>{dateCourte(CLIENT.depuis)}</small></div>
      </div>

      <div className="ec-grille">
        <section className="ec-carte ec-carte--large" aria-labelledby="srv-h">
          <div className="ec-carte__tete"><h2 id="srv-h">Mon serveur</h2><a className="link" href="/espace-client/serveurs">Tous les serveurs</a></div>
          <a className="ec-serveur" href={`/espace-client/serveurs/${s.id}`}>
            <img src={`/images/jeux/${s.jeu}-paysage.jpg`} alt="" width={320} height={180} />
            <div className="ec-serveur__info">
              <p className="ec-etat ec-etat--ok"><span />En ligne</p>
              <h3>{s.nom}</h3>
              <p className="ec-muted">{s.offre} · {s.logiciel} {s.version} · {s.emplacement}</p>
              <p className="ec-mono">{s.adresse}:{s.port}</p>
              <div className="ec-jauges">
                <span>Mémoire <b>3,4 / 8 Go</b></span><span>Joueurs <b>6 / {s.joueursMax}</b></span><span>Disque <b>12,6 / 40 Go</b></span>
              </div>
            </div>
            <span className="ec-serveur__cta">Ouvrir le panel</span>
          </a>
        </section>

        <section className="ec-carte" aria-labelledby="act-h">
          <div className="ec-carte__tete"><h2 id="act-h">Activité récente</h2></div>
          <ul className="ec-fil">{ACTIVITE.map(([q, t]) => <li key={t}><span>{q}</span>{t}</li>)}</ul>
        </section>

        <section className="ec-carte" aria-labelledby="fac-h">
          <div className="ec-carte__tete"><h2 id="fac-h">Dernières factures</h2><a className="link" href="/espace-client/factures">Toutes</a></div>
          <ul className="ec-liste">
            {FACTURES.slice(0, 3).map((f) => (
              <li key={f.numero}><span><b>{f.libelle}</b><small>{dateCourte(f.date)}</small></span><span>{prixEuros(f.montant)}<em className={f.statut === "Payée" ? "ec-pastille ec-pastille--ok" : "ec-pastille"}>{f.statut}</em></span></li>
            ))}
          </ul>
        </section>

        <section className="ec-carte" aria-labelledby="tic-h">
          <div className="ec-carte__tete"><h2 id="tic-h">Support</h2><a className="link" href="/espace-client/support">Mes tickets</a></div>
          <ul className="ec-liste">
            {TICKETS.map((t) => (
              <li key={t.numero}><a className="ec-lien-ligne" href={`/espace-client/support/${t.numero}`}><span><b>{t.sujet}</b><small>{t.numero} · {dateCourte(t.date)}</small></span><em className={t.statut === "Résolu" ? "ec-pastille ec-pastille--ok" : "ec-pastille ec-pastille--attente"}>{t.statut}</em></a></li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
