import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { prix, trouverOffre } from "@/lib/offres";
import { Attente, BaseIndisponible, Fleche } from "../../_composants";
import { VISUELS, srcset } from "@/lib/visuels";

async function FicheOffre({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connection();
  let offre;
  try {
    offre = await trouverOffre(slug);
  } catch (e) {
    console.error("Fiche indisponible :", e);
    return <BaseIndisponible />;
  }
  if (!offre) notFound();

  const lignes: [string, string][] = [
    ["Processeur", `${offre.cpu} vCPU`],
    ["Mémoire", `${offre.ram_go} Go`],
    ["Stockage", `${offre.stockage_go} Go NVMe`],
  ];
  if (offre.joueurs) lignes.push(["Joueurs", `jusqu'à ${offre.joueurs}`]);
  lignes.push(["Prix", `${prix(offre.prix_centimes)} par mois`]);

  const v = VISUELS[offre.slug];
  return (
    <div className="grid grid--top offer-detail">
      <div className="span-6 stack-4">
        <p className="t-label">{offre.categorie === "vps" ? "VPS Linux" : `Serveur ${offre.jeu}`}</p>
        <h1>{offre.nom}</h1>
        <p className="t-lead">{offre.description}</p>
        <div className="btn-row">
          <a className="btn btn--primary" href={`/commander?offre=${offre.slug}`}>Demander ce serveur<Fleche /></a>
          <a className="btn btn--secondary" href="/offres">Comparer les offres</a>
        </div>
      </div>
      <div className="span-6 start-7 stack-6">
        {v && (
          <div className="frame frame--photo">
            <img className="frame__img" src={`/images/photo-${v.id}-960.jpg`} srcSet={srcset(v.id)} sizes="(max-width: 1023px) 100vw, 50vw" width={960} height={640} alt={v.alt} fetchPriority="high" data-source="stand-in" data-subject={offre.jeu ?? "servers"} />
          </div>
        )}
        <ul className="rows rows--spec">
          {lignes.map(([nom, valeur]) => (
            <li key={nom}><span className="rows__name">{nom}</span><span className="rows__value">{valeur}</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function PageOffre({ params }: PageProps<"/offres/[slug]">) {
  return (
    <main id="top">
      <section className="section" aria-label="Fiche de l'offre">
        <div className="wrap">
          <Suspense fallback={<Attente />}>
            <FicheOffre params={params} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
