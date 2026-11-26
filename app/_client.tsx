"use client";

import { useMemo, useState } from "react";
import { DOMAINES, DUREES, OPTIONS_JEU, prixEuros, type CleDuree, type GammeVps, type Jeu } from "@/lib/catalogue";
import { devis } from "@/lib/tarif";

function Choix<T extends string>({ titre, options, valeur, onChange, note }: { titre: string; options: { cle: T; libelle: string; detail?: string }[]; valeur: T; onChange: (v: T) => void; note?: string }) {
  return (
    <fieldset className="choix">
      <legend className="t-small">{titre}{note && <span className="muted"> · {note}</span>}</legend>
      <div className="choix__options">
        {options.map((o) => (
          <button key={o.cle} type="button" className="choix__btn" aria-pressed={o.cle === valeur} onClick={() => onChange(o.cle)}>
            <span>{o.libelle}</span>
            {o.detail && <span className="t-small muted">{o.detail}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const dureesAvec = (r: Jeu["remises"]) =>
  DUREES.map((d) => ({ cle: d.cle as CleDuree, libelle: d.libelle, detail: d.cle === "mensuel" ? "sans engagement" : `−${r[d.cle as Exclude<CleDuree, "mensuel">]} %` }));

const lien = (produit: string, parametres: Record<string, string>) => `/commander?${new URLSearchParams({ produit, ...parametres })}`;

export function ConfigurateurJeu({ jeu }: { jeu: Jeu }) {
  const [palier, setPalier] = useState(String((jeu.paliers.find((p) => p.populaire) ?? jeu.paliers[0]).valeur));
  const [stockage, setStockage] = useState(OPTIONS_JEU.stockage[0].libelle);
  const [emplacement, setEmplacement] = useState(OPTIONS_JEU.emplacement[0].libelle);
  const [sauvegarde, setSauvegarde] = useState(OPTIONS_JEU.sauvegarde[0].libelle);
  const [duree, setDuree] = useState<CleDuree>("mensuel");
  const d = useMemo(() => devis(`jeu-${jeu.slug}`, { palier, stockage, emplacement, sauvegarde, duree })!, [jeu.slug, palier, stockage, emplacement, sauvegarde, duree]);
  const opt = (l: { libelle: string; prix: number }[]) => l.map((o) => ({ cle: o.libelle, libelle: o.libelle, detail: o.prix ? `+${prixEuros(o.prix)}` : "inclus" }));

  return (
    <div className="grid grid--top configurateur">
      <div className="span-7 stack-6">
        <Choix titre={jeu.unite === "ram" ? "Mémoire" : "Nombre de joueurs"} valeur={palier} onChange={setPalier}
          options={jeu.paliers.map((p) => ({ cle: String(p.valeur), libelle: p.libelle, detail: prixEuros(p.prix) }))} />
        <Choix titre="Stockage NVMe" valeur={stockage} onChange={setStockage} options={opt(OPTIONS_JEU.stockage)} />
        <Choix titre="Emplacement" valeur={emplacement} onChange={setEmplacement} options={opt(OPTIONS_JEU.emplacement)} />
        <Choix titre="Sauvegarde automatique" valeur={sauvegarde} onChange={setSauvegarde} options={opt(OPTIONS_JEU.sauvegarde)} />
        <Choix titre="Durée" valeur={duree} onChange={setDuree} options={dureesAvec(jeu.remises)} />
      </div>
      <aside className="span-4 start-9 card recap">
        <h3>Votre serveur {jeu.nom}</h3>
        <ul className="rows rows--spec">
          {d.lignes.map((l) => <li key={l.libelle}><span className="rows__name">{l.libelle}</span><span className="rows__value">{l.valeur}</span></li>)}
        </ul>
        <p className="recap__prix">{prixEuros(d.mensuel)} <span className="t-small muted">TTC par mois</span></p>
        <a className="btn btn--primary" href={lien(d.produit, d.parametres)}>Commander ce serveur</a>
        <p className="t-small muted">Livraison immédiate après la demande, sans engagement au mois.</p>
      </aside>
    </div>
  );
}

export function ConfigurateurVps({ vps }: { vps: GammeVps }) {
  const [gamme, setGamme] = useState<"intel" | "amd">("intel");
  const [duree, setDuree] = useState<CleDuree>("mensuel");
  const liste = gamme === "amd" ? vps.amd : vps.intel;
  return (
    <div className="stack-6">
      <div className="grid">
        <div className="span-6"><Choix titre="Gamme" valeur={gamme} onChange={setGamme} options={[
          { cle: "intel", libelle: "Classique", detail: "Intel Xeon Gold, Paris" },
          { cle: "amd", libelle: "Premium", detail: "AMD Ryzen 9 7950X3D" },
        ]} /></div>
        <div className="span-6"><Choix titre="Durée" valeur={duree} onChange={setDuree} options={dureesAvec(vps.remises)} /></div>
      </div>
      <div className="grid paliers">
        {liste.map((p) => {
          const d = devis(`vps-${vps.slug}`, { gamme, palier: p.nom, duree })!;
          return (
            <article key={p.nom} className={`card card--plan span-3${p.populaire ? " is-featured" : ""}`}>
              <h3>{p.nom}{p.populaire && <span className="badge">Le plus choisi</span>}</h3>
              <p className="recap__prix">{prixEuros(d.mensuel)} <span className="t-small muted">par mois</span></p>
              <ul className="rows rows--spec">
                <li><span className="rows__name">Processeur</span><span className="rows__value">{p.vcpu} vCPU</span></li>
                <li><span className="rows__name">Mémoire</span><span className="rows__value">{p.ram} Go</span></li>
                <li><span className="rows__name">Stockage</span><span className="rows__value">{p.disque} Go</span></li>
                <li><span className="rows__name">Débit</span><span className="rows__value">{p.debit} Mbit/s</span></li>
                <li><span className="rows__name">Geekbench 6</span><span className="rows__value">{p.geekbench}</span></li>
              </ul>
              <a className="btn btn--primary" href={lien(d.produit, d.parametres)}>Commander {p.nom}</a>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function FormulesBot({ formules, remises }: { formules: { nom: string; vcpu: number; ram: string; disque: string; bases: number; prix: number; populaire?: boolean }[]; remises: Jeu["remises"] }) {
  const [duree, setDuree] = useState<CleDuree>("mensuel");
  return (
    <div className="stack-6">
      <Choix titre="Durée" valeur={duree} onChange={setDuree} options={dureesAvec(remises)} />
      <div className="grid paliers">
        {formules.map((f) => {
          const d = devis("bot-discord", { formule: f.nom, duree })!;
          return (
            <article key={f.nom} className={`card card--plan span-3${f.populaire ? " is-featured" : ""}`}>
              <h3>{f.nom}{f.populaire && <span className="badge">Le plus choisi</span>}</h3>
              <p className="recap__prix">{prixEuros(d.mensuel)} <span className="t-small muted">par mois</span></p>
              <ul className="rows rows--spec">
                <li><span className="rows__name">Processeur</span><span className="rows__value">{f.vcpu} vCPU</span></li>
                <li><span className="rows__name">Mémoire</span><span className="rows__value">{f.ram}</span></li>
                <li><span className="rows__name">Stockage</span><span className="rows__value">{f.disque}</span></li>
                <li><span className="rows__name">Bases MySQL</span><span className="rows__value">{f.bases}</span></li>
              </ul>
              <a className="btn btn--primary" href={lien(d.produit, d.parametres)}>Commander {f.nom}</a>
            </article>
          );
        })}
      </div>
    </div>
  );
}

// A demonstration search: no registry is queried, every name is shown as free (the site says so)
export function RechercheDomaine() {
  const [saisie, setSaisie] = useState("");
  const nom = saisie.toLowerCase().replace(/\.[a-z]+$/, "").replace(/[^a-z0-9-]/g, "").slice(0, 63);
  return (
    <div className="stack-4 recherche-domaine">
      <div className="field">
        <label htmlFor="f-domaine">Nom de domaine</label>
        <input id="f-domaine" type="text" inputMode="url" autoComplete="off" placeholder="monserveur" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
      </div>
      {nom && (
        <ul className="rows">
          {DOMAINES.slice(0, 6).map(([ext, p1]) => (
            <li key={ext}>
              <span className="rows__name">{nom}{ext}</span>
              <p>Disponible dans cette démonstration, {prixEuros(p1)} la première année.</p>
              <a className="rows__value link" href={lien("nom-de-domaine", { nom, extension: ext, duree: "annuel" })}>Réserver</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
