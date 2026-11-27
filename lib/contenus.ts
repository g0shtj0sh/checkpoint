// Content pages: blog, glossary, legal. Checkpoint and JCorp are fictitious (BTS SIO SISR project).

export type Article = { slug: string; titre: string; date: string; resume: string; image: string; corps: string[] };

export const ARTICLES: Article[] = [
  {
    slug: "choisir-la-ram-serveur-minecraft", titre: "Combien de mémoire pour un serveur Minecraft", date: "2026-11-12", image: "/images/jeux/minecraft-960.jpg",
    resume: "Vanilla, plugins ou modpacks : la mémoire à prévoir selon le nombre de joueurs et les mods.",
    corps: [
      "Un serveur vanilla de dix joueurs tient dans 4 Go de mémoire. Au-delà, chaque joueur charge des morceaux du monde, et la mémoire monte avec la distance de vue.",
      "Les plugins Paper ou Spigot ajoutent peu ; les modpacks Forge ou NeoForge en revanche chargent des milliers de blocs et d'objets : comptez 8 Go pour un modpack léger, 12 Go pour un modpack lourd.",
      "Le bon réflexe : partir du palier inférieur et regarder la mémoire dans la console du panel. Le changement de palier se fait au prorata, sans réinstaller.",
    ],
  },
  {
    slug: "proteger-son-serveur-ddos", titre: "Comment un serveur de jeu est protégé contre les DDoS", date: "2026-10-28", image: "/images/illu/anti-ddos.jpg",
    resume: "Ce que fait le filtrage XDP, pourquoi il est inclus et ce qu'il ne remplace pas.",
    corps: [
      "Une attaque par déni de service envoie plus de trafic que la ligne n'en supporte. Le filtrage doit donc intervenir avant le serveur, au plus près de la carte réseau.",
      "Chez Checkpoint, une première couche XDP et eBPF écarte les paquets malformés et les floods connus ; une seconde, nftables, applique des règles propres à chaque jeu.",
      "La protection ne remplace pas un mot de passe administrateur solide ni des mises à jour : elle protège la disponibilité, pas les comptes.",
    ],
  },
  {
    slug: "supervision-prometheus-grafana", titre: "Comment nous surveillons nos serveurs", date: "2026-11-19", image: "/images/illu/datacenter.jpg",
    resume: "Prometheus, Grafana et des alertes Discord : la supervision qui tourne derrière Checkpoint.",
    corps: [
      "Chaque machine expose ses mesures (processeur, mémoire, disque, services) ; Prometheus les relève toutes les quinze secondes et les garde quinze jours.",
      "Grafana affiche ces mesures dans des tableaux de bord et évalue des règles d'alerte : une machine injoignable pendant une minute déclenche un message sur le Discord de l'équipe, puis un second message quand elle revient.",
      "La page Statut du site lit ces mêmes mesures en direct.",
    ],
  },
];

export const LEXIQUE: [string, string][] = [
  ["Anti-DDoS", "Protection qui filtre le trafic d'attaque destiné à saturer un serveur."],
  ["Bungee, Velocity", "Proxys qui relient plusieurs serveurs Minecraft en un seul réseau."],
  ["EPP (code)", "Code d'autorisation demandé pour transférer un nom de domaine d'un registraire à un autre."],
  ["KVM", "Technologie de virtualisation qui réserve des ressources à chaque VPS."],
  ["Modpack", "Ensemble de mods installés ensemble, avec leurs versions compatibles."],
  ["NVMe", "Interface de stockage plus rapide que le SATA, utilisée par les SSD récents."],
  ["Palier", "Niveau d'une offre : mémoire ou nombre de joueurs, et son prix."],
  ["Panel", "Interface web qui sert à gérer son serveur : console, fichiers, mods, sauvegardes."],
  ["Pterodactyl", "Panel libre de gestion de serveurs de jeux, qui isole chaque serveur dans un conteneur. Il est préinstallé sur notre VPS Pterodactyl ; le site Checkpoint, lui, est déployé avec Dokploy."],
  ["Slot", "Place de joueur connecté en même temps sur un serveur."],
  ["SRV (enregistrement)", "Entrée DNS qui indique le port d'un service, pour se connecter avec un nom seul."],
  ["Wipe", "Remise à zéro d'un monde ou des inventaires, courante sur Rust."],
];

// The software behind Checkpoint (shown as tools, never as partners)
export const OUTILS: [string, string, string][] = [
  ["Dokploy", "Déploie le site depuis GitHub dans des conteneurs Docker.", "https://dokploy.com/"],
  ["Prometheus", "Relève les mesures de chaque machine.", "https://prometheus.io/"],
  ["Grafana", "Tableaux de bord et alertes de la supervision.", "https://grafana.com/"],
  ["PostgreSQL", "Base de données du catalogue et des demandes.", "https://www.postgresql.org/"],
  ["GLPI", "Inventaire du parc et suivi des tickets du support.", "https://glpi-project.org/"],
  ["Proxmox VE", "Hyperviseur qui héberge les machines virtuelles de JCorp.", "https://www.proxmox.com/"],
];
