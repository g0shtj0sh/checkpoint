// Stand-in photographs of each game's setting (Wikimedia Commons, free licences, see /credits).
// The page never shows a protected game's own art: a game with no art of ours gets its setting.
export type Visuel = { id: string; alt: string; pos?: string };

export const VISUELS: Record<string, Visuel> = {
  "minecraft-starter": { id: "f71376820", alt: "Une plaine d'herbes dorées au pied de montagnes enneigées" },
  "minecraft-pro": { id: "f175754824", alt: "Des nuages du matin au-dessus d'une vallée de forêts et de montagnes" },
  valheim: { id: "f828522", alt: "Un fjord bleu entre des montagnes boisées" },
  rust: { id: "f5255414", alt: "Les ruines d'anciens fours industriels au pied d'une falaise" },
  palworld: { id: "f143579481", alt: "Un lac calme, un gros rocher et des pentes vertes" },
  ark: { id: "f114658034", alt: "Une forêt tropicale dense sous un ciel couvert" },
  "vps-essentiel": { id: "f44808038", alt: "Deux rangées de baies de serveurs dans une salle machine" },
  "vps-performance": { id: "f44808038", alt: "Deux rangées de baies de serveurs dans une salle machine" },
};

export function srcset(id: string): string {
  const big = id === "f44808038" ? `, /images/photo-${id}-1600.jpg 1600w` : "";
  return `/images/photo-${id}-500.jpg 500w, /images/photo-${id}-960.jpg 960w${big}`;
}
