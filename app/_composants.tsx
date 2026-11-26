import { prix, type Offre } from "@/lib/offres";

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
