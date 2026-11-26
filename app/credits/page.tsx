import type { Metadata } from "next";

export const metadata: Metadata = { title: "Crédits photographiques" };

export default function Credits() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="credits-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="credits-h">Crédits photographiques</h1>
            <p>Les photographies du site viennent de Wikimedia Commons, sous licence libre.</p>
          </div>
          <ul className="rows">
            <li>
              <a className="rows__name link" href="https://commons.wikimedia.org/wiki/File:Datacenter_Server_Racks_(22370909788).jpg">
                Salle de serveurs
              </a>
              <p>Carl Lender, Wikimedia Commons</p>
              <a className="rows__value link" href="https://creativecommons.org/licenses/by/2.0">CC BY 2.0</a>
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
