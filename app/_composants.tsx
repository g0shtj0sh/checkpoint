import { prix, type Offre } from "@/lib/offres";
import { VISUELS, srcset } from "@/lib/visuels";

export function Fleche() {
  return (
    <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
      <path className="m-arrow__stem" d="M1 6h8" />
      <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  );
}

export function fiche(o: Offre): string {
  const parts = [`${o.cpu} vCPU`, `${o.ram_go} Go de mémoire`, `${o.stockage_go} Go NVMe`];
  if (o.joueurs) parts.push(`jusqu'à ${o.joueurs} joueurs`);
  return parts.join(", ");
}

// One list of offers, read across: the name and its specs left, the monthly price right.
export function ListeOffres({ offres }: { offres: Offre[] }) {
  return (
    <ul className="rows">
      {offres.map((o) => (
        <li key={o.id}>
          <a className="rows__name link" href={`/offres/${o.slug}`}>{o.nom}</a>
          <p>{fiche(o)}</p>
          <span className="rows__value">{prix(o.prix_centimes)} par mois</span>
        </li>
      ))}
    </ul>
  );
}

// One linked card per offer: the setting's photograph, then the name, its specs and the monthly price.
function Carte({ o }: { o: Offre }) {
  const v = VISUELS[o.slug];
  return (
    <a className="card card--open span-4 offer-card" href={`/offres/${o.slug}`}>
      {v && (
        <div className="panel panel--top">
          <img className="frame__img" src={`/images/photo-${v.id}-960.jpg`} srcSet={srcset(v.id)} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" width={960} height={640} alt={v.alt} loading="lazy" decoding="async" data-source="stand-in" data-subject={o.jeu ?? "servers"} />
        </div>
      )}
      <h3>{o.nom}</h3>
      <p>{fiche(o)}</p>
      <p className="offer-card__price">{prix(o.prix_centimes)} <span className="muted t-small">par mois</span></p>
    </a>
  );
}

// tete: the section's head. Given, the cards run as two screens (a .g2 section): the head and the first
// row of three on the first, the next row on the second, as the kit's starter lays out a card group.
export function CartesOffres({ offres, tete }: { offres: Offre[]; tete?: React.ReactNode }) {
  if (!tete) {
    return <div className="grid offer-cards">{offres.map((o) => <Carte key={o.id} o={o} />)}</div>;
  }
  return (
    <>
      <div className="group">
        {tete}
        <div className="grid offer-cards">{offres.slice(0, 3).map((o) => <Carte key={o.id} o={o} />)}</div>
      </div>
      <div className="grid offer-cards">{offres.slice(3).map((o) => <Carte key={o.id} o={o} />)}</div>
    </>
  );
}

export function BaseIndisponible() {
  return (
    <div className="card">
      <h3>Catalogue indisponible pour le moment</h3>
      <p>La base de données ne répond pas. L&apos;alerte est partie vers l&apos;équipe d&apos;exploitation ; réessayez dans quelques minutes.</p>
    </div>
  );
}

export function Attente() {
  return <p className="t-small muted" role="status">Chargement des offres…</p>;
}
