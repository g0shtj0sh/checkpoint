"use client";

import { useEffect, useMemo, useState } from "react";
import { DUREES, OPTIONS_JEU, nbsp, nombre, prixEuros, type CleDuree, type GammeVps, type Jeu } from "@/lib/catalogue";
import { devis } from "@/lib/tarif";

function Choix<T extends string>({ titre, options, valeur, onChange, note }: { titre: string; options: { cle: T; libelle: string; detail?: string }[]; valeur: T; onChange: (v: T) => void; note?: string }) {
  return (
    <fieldset className="choix">
      <legend className="t-small">{titre}{note && <span className="muted"> · {note}</span>}</legend>
      <div className="choix__options">
        {options.map((o) => (
          <button key={o.cle} type="button" className="choix__btn" aria-pressed={o.cle === valeur} onClick={() => onChange(o.cle)}>
            <span>{nbsp(o.libelle)}</span>
            {o.detail && <span className="t-small muted">{nbsp(o.detail)}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const dureesAvec = (r: Jeu["remises"]) =>
  DUREES.map((d) => ({ cle: d.cle as CleDuree, libelle: d.libelle, detail: d.cle === "mensuel" ? "sans engagement" : `−${r[d.cle as Exclude<CleDuree, "mensuel">]}\u00a0%` }));

const lien = (produit: string, parametres: Record<string, string>) => `/commander?${new URLSearchParams({ produit, ...parametres })}`;

/** Reprend la configuration passée dans l'adresse (lien « Modifier ma configuration » de la commande) */
function useConfigDepuisAdresse(appliquer: (p: URLSearchParams) => void) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { const p = new URLSearchParams(window.location.search); if (p.size) appliquer(p); }, []);
}
const dureeValide = (v: string | null): v is CleDuree => DUREES.some((d) => d.cle === v);

export function ConfigurateurJeu({ jeu }: { jeu: Jeu }) {
  const [palier, setPalier] = useState(String((jeu.paliers.find((p) => p.populaire) ?? jeu.paliers[0]).valeur));
  const [stockage, setStockage] = useState(OPTIONS_JEU.stockage[0].libelle);
  const [emplacement, setEmplacement] = useState(OPTIONS_JEU.emplacement[0].libelle);
  const [sauvegarde, setSauvegarde] = useState(OPTIONS_JEU.sauvegarde[0].libelle);
  const [duree, setDuree] = useState<CleDuree>("mensuel");
  useConfigDepuisAdresse((p) => {
    const v = (cle: string, permis: string[], fixer: (x: string) => void) => { const x = p.get(cle); if (x && permis.includes(x)) fixer(x); };
    v("palier", jeu.paliers.map((x) => String(x.valeur)), setPalier);
    v("stockage", OPTIONS_JEU.stockage.map((x) => x.libelle), setStockage);
    v("emplacement", OPTIONS_JEU.emplacement.map((x) => x.libelle), setEmplacement);
    v("sauvegarde", OPTIONS_JEU.sauvegarde.map((x) => x.libelle), setSauvegarde);
    const du = p.get("duree"); if (dureeValide(du)) setDuree(du);
  });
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
          {d.lignes.map((l) => <li key={l.libelle}><span className="rows__name">{l.libelle}</span><span className="rows__value">{nbsp(l.valeur)}</span></li>)}
        </ul>
        <p className="recap__prix">{prixEuros(d.mensuel)} <span className="t-small muted nowrap">TTC par mois</span></p>
        <a className="btn btn--primary" href={lien(d.produit, d.parametres)}>Commander ce serveur</a>
        <p className="t-small muted">Livraison immédiate après la demande, sans engagement au mois.</p>
      </aside>
    </div>
  );
}

export function ConfigurateurVps({ vps }: { vps: GammeVps }) {
  const [gamme, setGamme] = useState<"intel" | "amd">("intel");
  const [duree, setDuree] = useState<CleDuree>("mensuel");
  useConfigDepuisAdresse((p) => {
    const g = p.get("gamme"); if (g === "intel" || g === "amd") setGamme(g);
    const du = p.get("duree"); if (dureeValide(du)) setDuree(du);
  });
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
              <p className="recap__prix">{prixEuros(d.mensuel)} <span className="t-small muted nowrap">par mois</span></p>
              <ul className="rows rows--spec">
                <li><span className="rows__name">Processeur</span><span className="rows__value">{p.vcpu}&nbsp;vCPU</span></li>
                <li><span className="rows__name">Mémoire</span><span className="rows__value">{p.ram}&nbsp;Go</span></li>
                <li><span className="rows__name">Stockage</span><span className="rows__value">{p.disque}&nbsp;Go</span></li>
                <li><span className="rows__name">Débit</span><span className="rows__value">{nombre(p.debit)}&nbsp;Mbit/s</span></li>
                <li><span className="rows__name">Geekbench 6</span><span className="rows__value">{nombre(p.geekbench)}&nbsp;pts</span></li>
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
  useConfigDepuisAdresse((p) => { const du = p.get("duree"); if (dureeValide(du)) setDuree(du); });
  return (
    <div className="stack-6">
      <Choix titre="Durée" valeur={duree} onChange={setDuree} options={dureesAvec(remises)} />
      <div className="grid paliers">
        {formules.map((f) => {
          const d = devis("bot-discord", { formule: f.nom, duree })!;
          return (
            <article key={f.nom} className={`card card--plan span-3${f.populaire ? " is-featured" : ""}`}>
              <h3>{f.nom}{f.populaire && <span className="badge">Le plus choisi</span>}</h3>
              <p className="recap__prix">{prixEuros(d.mensuel)} <span className="t-small muted nowrap">par mois</span></p>
              <ul className="rows rows--spec">
                <li><span className="rows__name">Processeur</span><span className="rows__value">{f.vcpu}&nbsp;vCPU</span></li>
                <li><span className="rows__name">Mémoire</span><span className="rows__value">{nbsp(f.ram)}</span></li>
                <li><span className="rows__name">Stockage</span><span className="rows__value">{nbsp(f.disque)}</span></li>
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

