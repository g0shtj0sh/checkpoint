"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONES: Record<string, string> = {
  accueil: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  serveurs: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01",
  factures: "M6 2h9l5 5v15H6zM14 2v6h6M9 13h6M9 17h6",
  support: "M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z",
  parametres: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  retour: "M19 12H5M12 19l-7-7 7-7",
};

const LIENS: [string, string, string][] = [
  ["/espace-client", "Accueil", "accueil"],
  ["/espace-client/serveurs", "Serveurs", "serveurs"],
  ["/espace-client/factures", "Factures", "factures"],
  ["/espace-client/support", "Support", "support"],
  ["/espace-client/parametres", "Paramètres", "parametres"],
];

export function Icone({ nom }: { nom: string }) {
  return <svg className="ec-ico" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONES[nom]} /></svg>;
}

export function NavClient() {
  const chemin = usePathname();
  const actif = (href: string) => (href === "/espace-client" ? chemin === href : chemin.startsWith(href));
  return (
    <nav className="ec-nav" aria-label="Espace client">
      {LIENS.map(([href, libelle, ico]) => (
        <Link key={href} href={href} className={actif(href) ? "is-actif" : undefined} aria-current={actif(href) ? "page" : undefined}>
          <Icone nom={ico} />{libelle}
        </Link>
      ))}
    </nav>
  );
}
