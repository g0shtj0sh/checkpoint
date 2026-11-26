import type { Metadata } from "next";

export const metadata: Metadata = { title: "Crédits photographiques" };

export default function Credits() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="credits-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="credits-h">Crédits photographiques</h1>
            <p>Les visuels des jeux sont les images officielles de leurs éditeurs (pages Steam, minecraft.net, hytale.com, rockstargames.com), utilisées ici dans un projet scolaire, sans but commercial ; ils restent la propriété de leurs ayants droit. Les autres photographies viennent de Wikimedia Commons, sous licence libre.</p>
          </div>
          <ul className="rows">
            <li>
              <a className="rows__name link" href="https://commons.wikimedia.org/wiki/File:Datacenter_Server_Racks_(22370909788).jpg">Salle de serveurs</a>
              <p>Carl Lender from Sunrise, USA, Wikimedia Commons</p>
              <a className="rows__value link" href="https://creativecommons.org/licenses/by/2.0">CC BY 2.0</a>
            </li>
            <li>
              <a className="rows__name link" href="https://commons.wikimedia.org/wiki/File:Lofoten_2.jpg">Lac aux Lofoten</a>
              <p>Pantona, Wikimedia Commons</p>
              <a className="rows__value link" href="https://creativecommons.org/licenses/by-sa/4.0">CC BY-SA 4.0</a>
            </li>
            <li>
              <a className="rows__name link" href="https://commons.wikimedia.org/wiki/File:Hornos_de_yeso_(Juslibol).jpg">Fours à gypse de Juslibol</a>
              <p>Willtron, Wikimedia Commons</p>
              <a className="rows__value link" href="https://creativecommons.org/licenses/by-sa/3.0">CC BY-SA 3.0</a>
            </li>
            <li>
              <a className="rows__name link" href="https://commons.wikimedia.org/wiki/File:Palawan_Island,_Tropical_rainforest,_Philippines.jpg">Forêt tropicale de Palawan</a>
              <p>Vyacheslav Argenberg, Wikimedia Commons</p>
              <a className="rows__value link" href="https://creativecommons.org/licenses/by/4.0">CC BY 4.0</a>
            </li>
            <li>
              <a className="rows__name link" href="https://commons.wikimedia.org/wiki/File:Fresh_Snow_On_A_Fall_Day_(225959273).jpeg">Plaine sous la neige fraîche</a>
              <p>Paula Krugerud, Wikimedia Commons</p>
              <a className="rows__value link" href="https://creativecommons.org/licenses/by/3.0">CC BY 3.0</a>
            </li>
            <li>
              <a className="rows__name link" href="https://commons.wikimedia.org/wiki/File:Morning_Clouds_Over_North_Van_Mountain_Valley_(5).jpg">Nuages sur une vallée de montagne</a>
              <p>David Zhang, Wikimedia Commons</p>
              <a className="rows__value link" href="https://creativecommons.org/licenses/by-sa/2.0">CC BY-SA 2.0</a>
            </li>
            <li>
              <a className="rows__name link" href="https://commons.wikimedia.org/wiki/File:Norwegian_Fjord.jpg">Fjord norvégien</a>
              <p>Erik A. Drabløs, Wikimedia Commons</p>
              <a className="rows__value link" href="https://creativecommons.org/licenses/by-sa/2.5">CC BY-SA 2.5</a>
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
