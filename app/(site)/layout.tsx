import pkg from "@/package.json";
import { JEUX, VPS, prixAppel, prixEuros } from "@/lib/catalogue";
import { EntreeMenu } from "@/app/_ui";

// The public site: the bar, the page, the footer. The customer area has its own layout without them.
// The Checkpoint flag (brand/logo, built by brand/source/build.py): a cream pole, two beige squares on a diagonal
const LOGO = (
  <svg className="logo-drapeau" viewBox="52 36 152 176" aria-hidden="true">
    <path className="logo-hampe" fill="var(--ink)" d="M52 48a12 12 0 0 1 24 0v152a12 12 0 0 1-24 0z" />
    <path className="logo-carre logo-carre--1" fill="var(--accent)" d="M84 40h60v44H84z" />
    <path className="logo-carre logo-carre--2" fill="var(--accent)" d="M144 84h60v44h-60z" />
  </svg>
);

const ARROW = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

const CHEV = (
  <svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const DISPO = JEUX.filter((j) => !j.bientot);

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
        <header className="nav">
          <div className="wrap nav__bar">
            <a className="skip-link" href="#top">Aller au contenu</a>
            <a className="nav__logo" href="/" aria-label="Checkpoint, accueil">{LOGO}<span>Checkpoint</span></a>
            <nav className="nav__links" aria-label="Principal">
              <div className="nav__item">
                <a className="nav__link" href="/serveur-de-jeux">Serveurs de jeux {CHEV}</a>
                <div className="nav__menu nav__menu--jeux">
                  <div className="wrap">
                    <div className="menu-tete"><span className="t-label">Tous les jeux</span><a className="menu-tete__lien" href="/serveur-de-jeux">Voir les {DISPO.length} jeux{ARROW}</a></div>
                    <div className="menu-col menu-jeux">
                      {JEUX.map((j) => j.bientot
                        ? <EntreeMenu key={j.slug} href="/serveur-de-jeux" nom={j.nom} detail="bientôt disponible" image={`/images/jeux/${j.slug}-480.jpg`} />
                        : <EntreeMenu key={j.slug} href={"/jeux/" + j.slug} nom={j.nom} detail={`à partir de ${prixEuros(prixAppel(j)!)}`} image={`/images/jeux/${j.slug}-480.jpg`} />)}
                    </div>
                  </div>
                </div>
              </div>
              <div className="nav__item nav__item--carte">
                <a className="nav__link" href="/vps">VPS {CHEV}</a>
                <div className="nav__menu"><div className="wrap grid">
                  <div className="menu-col">
                    <p className="t-label">Serveurs virtuels</p>
                    {VPS.map((v) => <EntreeMenu key={v.slug} href={"/vps/" + v.slug} nom={v.nom} detail={`à partir de ${prixEuros(v.intel[0].prix)}, ${v.acces}`} logo={({ linux: "linux-tux", windows: "windows" } as Record<string, string>)[v.slug]} />)}
                    <EntreeMenu href="/vps" nom="Comparer les 2 VPS" detail="accès, usages et prix côte à côte" icone="grille" />
                  </div>
                </div></div>
              </div>
              <div className="nav__item nav__item--carte">
                <a className="nav__link" href="/bot-discord">Cloud {CHEV}</a>
                <div className="nav__menu"><div className="wrap grid">
                  <div className="menu-col">
                    <p className="t-label">Services</p>
                    <EntreeMenu href="/bot-discord" nom="Bot Discord" detail="à partir de 1,99 € par mois" logo="discord-icon" />
                  </div>
                </div></div>
              </div>
              <div className="nav__item nav__item--carte">
                <a className="nav__link" href="/a-propos">Entreprise {CHEV}</a>
                <div className="nav__menu"><div className="wrap grid">
                  <div className="menu-col">
                    <p className="t-label">Checkpoint</p>
                    <EntreeMenu href="/a-propos" nom="À propos" detail="JCorp et son infrastructure" icone="info" />
                    <EntreeMenu href="/statut" nom="Statut des services" detail="l'état réel, en direct" icone="activite" />
                    <EntreeMenu href="/blog" nom="Blog" detail="guides d'hébergement" icone="article" />
                    <EntreeMenu href="/lexique" nom="Lexique" detail="les mots des serveurs" icone="livre" />
                    <EntreeMenu href="/partenaires" nom="Nos outils" detail="les logiciels derrière le site" icone="outil" />
                  </div>
                </div></div>
              </div>
            </nav>
            <div className="nav__actions">
              <a className="nav__statut" href="/statut"><span className="nav__point" aria-hidden="true" />Statut</a>
              <a className="btn btn--primary btn--client" href="/espace-client"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" /></svg>Mon espace client</a>
            </div>
            <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          </div>
        </header>

        {children}

        <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
          <div className="wrap">
            <div className="closing__cta close--word">
              <div className="section-head--split">
                <div>
                  <h2 id="close-h">Prêt à lancer votre serveur</h2>
                  <p className="t-lead">Livré en 60 secondes, sans engagement, à partir de 2,99 € par mois.</p>
                </div>
                <a className="btn btn--primary" href="/serveur-de-jeux">Choisir un serveur{ARROW}</a>
              </div>
              <p className="close__word" aria-hidden="true">Checkpoint</p>
            </div>
            <div className="closing__links">
              <div className="grid">
                <div className="span-4 stack-4">
                  <a className="nav__logo" href="/" aria-label="Checkpoint, accueil">{LOGO}<span>Checkpoint</span></a>
                  <p className="footer__lede">Serveurs de jeux et VPS sur Ryzen 9, anti-DDoS inclus et support 7 jours sur 7. Une marque de JCorp.</p>
                </div>
                <div className="span-2 footer__col"><h3>Jeux</h3><ul>{DISPO.slice(0, 6).map((j) => <li key={j.slug}><a href={"/jeux/" + j.slug}>{j.nom}</a></li>)}<li><a href="/serveur-de-jeux">Tous les jeux</a></li></ul></div>
                <div className="span-2 footer__col"><h3>VPS et cloud</h3><ul>{VPS.map((v) => <li key={v.slug}><a href={"/vps/" + v.slug}>{v.nom}</a></li>)}<li><a href="/bot-discord">Bot Discord</a></li></ul></div>
                <div className="span-2 footer__col"><h3>Entreprise</h3><ul><li><a href="/a-propos">À propos</a></li><li><a href="/statut">Statut</a></li><li><a href="/blog">Blog</a></li><li><a href="/lexique">Lexique</a></li><li><a href="/partenaires">Nos outils</a></li></ul></div>
                <div className="span-2 footer__col"><h3>Légal</h3><ul><li><a href="/mentions-legales">Mentions légales</a></li><li><a href="/cgv">CGV</a></li><li><a href="/confidentialite">Confidentialité</a></li><li><a href="/credits">Crédits</a></li></ul></div>
              </div>
              <div className="footer__legal">
                <span>&copy; 2026 JCorp · version {pkg.version} · projet de démonstration, aucun paiement</span>
                <span>Carte bancaire, Apple Pay et Google Pay (démonstration)</span>
              </div>
            </div>
          </div>
        </footer>
    </>
  );
}
