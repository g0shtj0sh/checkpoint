import type { Metadata } from "next";
import { PageTexte } from "@/app/_page-texte";

export const metadata: Metadata = { title: "Crédits" };

const SECTIONS: [string, string[]][] = [
  ["Visuels des jeux", [
    "Les visuels des jeux sont les images officielles de leurs éditeurs, reproduites pour illustrer les offres dans un projet scolaire sans but commercial ; ils restent leur propriété.",
    "Minecraft : Mojang Studios et Microsoft (minecraft.net). Hytale : Hypixel Studios (hytale.com). GTA 6 : Rockstar Games (rockstargames.com). FiveM et SixM : visuels de Grand Theft Auto V, Rockstar Games. RedM : visuels de Red Dead Redemption 2, Rockstar Games.",
    "Rust et Garry's Mod : Facepunch Studios. Palworld : Pocketpair. Valheim : Iron Gate. ARK: Survival Ascended et ARK: Survival Evolved : Studio Wildcard. 7 Days to Die : The Fun Pimps. DayZ et Arma Reforger : Bohemia Interactive. Unturned : Smartly Dressed Games. Satisfactory : Coffee Stain Studios. Terraria : Re-Logic. Farming Simulator 25 : Giants Software. Images issues de leurs pages Steam.",
  ]],
  ["Illustrations", ["Les illustrations de la protection anti-DDoS et de la salle de serveurs ont été générées avec ChatGPT (OpenAI) pour ce projet."]],
  ["Logo", ["Le logo Checkpoint a été dessiné pour ce projet ; son mot est construit d'après la police Geist."]],
  ["Icônes et logos de logiciels", [
    "Logos des systèmes, langages et logiciels : SVG Logos de Gil Barbara (licence CC0) et Simple Icons (licence CC0) ; ils restent les marques de leurs propriétaires.",
    "Icônes d'interface : Lucide (licence ISC).",
  ]],
  ["Police", ["Geist et Geist Mono, de Vercel, sous licence SIL Open Font License 1.1, servies par le site lui-même."]],
];

export default function Credits() {
  return <PageTexte titre="Crédits" intro="Les sources et licences des images, icônes et polices utilisées sur le site." sections={SECTIONS} />;
}
