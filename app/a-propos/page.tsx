import type { Metadata } from "next";
import { JEUX, VPS } from "@/lib/catalogue";
import { Fiche, Fleche, NoteClients } from "../_ui";

export const metadata: Metadata = { title: "À propos de Checkpoint" };

export default function APropos() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="ap-h">
        <div className="wrap grid grid--top">
          <div className="span-5 section-head">
            <h1 id="ap-h">Checkpoint, l&apos;hébergement de jeux de JCorp</h1>
            <p>Checkpoint est la marque grand public de JCorp, entreprise fictive d&apos;un projet de BTS SIO SISR : un hébergeur de serveurs de jeux et de VPS, avec une vraie infrastructure derrière.</p>
            <NoteClients />
            <div className="btn-row"><a className="btn btn--primary" href="/serveur-de-jeux">Voir les jeux<Fleche /></a></div>
          </div>
          <div className="span-6 start-7"><Fiche lignes={[
            ["Jeux", `${JEUX.filter((j) => !j.bientot).length} disponibles, ${JEUX.filter((j) => j.bientot).length} en préparation`],
            ["VPS", `${VPS.length} gammes : Linux, Windows et Pterodactyl`],
            ["Matériel annoncé", "AMD Ryzen 9 7950X3D, DDR5 ECC, NVMe"],
            ["Infrastructure réelle", "Proxmox VE, Active Directory, GLPI, Dokploy"],
            ["Supervision", "Prometheus et Grafana, alertes sur Discord"],
            ["Site", "Next.js et PostgreSQL, déployé à chaque commit GitHub"],
            ["Support", "En français, sur Discord"],
          ]} /></div>
        </div>
      </section>

      <section className="section" aria-labelledby="infra-h">
        <div className="wrap grid grid--top">
          <div className="span-6"><div className="illu"><img src="/images/illu/datacenter.jpg" alt="Une salle de serveurs éclairée de lumière ambrée" width={1200} height={800} loading="lazy" /></div></div>
          <div className="span-5 start-8 section-head">
            <h2 id="infra-h">Une vraie infrastructure derrière le site</h2>
            <p>Les machines tournent sur un hyperviseur Proxmox : annuaire Active Directory, supervision Prometheus et Grafana, parc suivi dans GLPI, et ce site déployé par Dokploy à chaque modification.</p>
            <div className="chiffres chiffres--2">
              <div><b>6</b><span>machines supervisées</span></div>
              <div><b>15 s</b><span>entre deux relevés</span></div>
              <div><b>16</b><span>règles d&apos;alerte</span></div>
              <div><b>1 min</b><span>pour être prévenu</span></div>
            </div>
            <p><a className="link" href="/statut">Voir le statut en direct</a></p>
          </div>
        </div>
      </section>
    </main>
  );
}
