// The demonstration customer account. Its servers, invoices and activity are read from the database (lib/serveurs.ts).

export const CLIENT = {
  prenom: "Alex",
  nom: "Martin",
  email: "alex.martin@checkpoint.example",
  numero: "CL-00412",
  depuis: "2026-09-14",
  langue: "Français",
};

export const dateCourte = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

// The demonstration account's support history, loaded once into the database (lib/db.ts)
export type Message = { auteur: "client" | "support" | "systeme"; nom: string; texte: string; date: string };
export const CONVERSATIONS: { numero: string; client: string; sujet: string; statut: "Ouvert" | "Résolu"; serveur: string; messages: Message[] }[] = [
  {
    numero: "T-1102", client: CLIENT.numero, sujet: "Changer le port du serveur", statut: "Résolu", serveur: "survie-entre-amis",
    messages: [
      { auteur: "client", nom: "Alex Martin", date: "2026-10-03T18:12:00+02:00", texte: "Bonjour, mes amis n'arrivent pas à se connecter avec l'adresse seule : ils doivent taper le port à chaque fois. Est-ce qu'on peut garder le port 25565 et avoir une adresse plus simple ?" },
      { auteur: "support", nom: "Léa, support Checkpoint", date: "2026-10-03T18:41:00+02:00", texte: "Bonjour Alex, c'est possible. Je vous attribue le port 25565, celui par défaut de Minecraft, et je crée l'adresse mc-survie.checkpoint.example : vos joueurs n'auront plus à saisir de port. Le changement demande un redémarrage du serveur, je peux le faire maintenant si personne n'est connecté ?" },
      { auteur: "client", nom: "Alex Martin", date: "2026-10-03T18:47:00+02:00", texte: "Oui allez-y, il n'y a personne en ligne. Merci !" },
      { auteur: "support", nom: "Léa, support Checkpoint", date: "2026-10-03T18:55:00+02:00", texte: "C'est fait : le serveur a redémarré sur le port 25565 et l'adresse mc-survie.checkpoint.example répond. Je passe le ticket en résolu ; répondez ici si quelque chose ne va pas, il se rouvrira." },
      { auteur: "systeme", nom: "Checkpoint", date: "2026-10-03T18:55:30+02:00", texte: "Ticket marqué comme résolu par le support." },
    ],
  },
  {
    numero: "T-1187", client: CLIENT.numero, sujet: "Installer le pack de mods Create", statut: "Ouvert", serveur: "survie-entre-amis",
    messages: [
      { auteur: "client", nom: "Alex Martin", date: "2026-11-24T18:05:00+01:00", texte: "Bonjour, je voudrais installer Create sur mon serveur, mais il tourne sous Paper. Est-ce que c'est possible sans perdre le monde actuel ?" },
      { auteur: "support", nom: "Hugo, support Checkpoint", date: "2026-11-24T19:20:00+01:00", texte: "Bonjour Alex. Create est un mod NeoForge : il ne fonctionne pas sous Paper, qui ne charge que des plugins. Deux options : passer le serveur en NeoForge (le monde est conservé, mais les plugins EssentialsX, LuckPerms et WorldEdit seront désactivés), ou créer un second serveur dédié aux mods. Je fais d'abord une sauvegarde complète dans les deux cas. Que préférez-vous ?" },
    ],
  },
];
