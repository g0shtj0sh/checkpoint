# Provisionneur Checkpoint

Service qui crée et pilote de **vrais serveurs de jeu Docker** à partir des lignes écrites par le site
dans PostgreSQL (`serveurs`, `serveur_commandes`) et qui remonte journal et statistiques (`serveur_journal`,
colonnes `cpu_pct`, `ram_utilisee_mo`, `joueurs`, `statut`, `message`).

## Fonctionnement
- Boucle de 2 s : lignes `statut='creation'` → port libre, conteneur `cp-<id>`, volume `/srv/checkpoint/<id>`,
  `--restart unless-stopped`, mémoire = min(`ram_mo`, 3072) Mo → `installation` → `en_ligne`.
- Commandes `demarrer`, `arreter`, `redemarrer`, `console`, `supprimer` traitées dans l'ordre, par serveur.
- Boucle de 5 s : nouvelles lignes de `docker logs` → journal (1000 dernières lignes gardées), stats Docker,
  joueurs (Minecraft via `rcon-cli list`), détection d'arrêt ou de plantage.

## Jeux, images et ports (publiés sur 10.2.101.154)
| Jeu | Image | Plage | Protocoles |
|---|---|---|---|
| Minecraft (Paper) | `itzg/minecraft-server` | 25565-25599 | TCP |
| FiveM | `spritsail/fivem` | 30120-30139 | TCP + UDP |
| Unturned | `gameservermanagers/gameserver:unt` (LinuxGSM) | 27015-27034, 2 ports par serveur | UDP (+TCP) |
| Garry's Mod | `gameservermanagers/gameserver:gmod` (LinuxGSM) | 27100-27119 | TCP + UDP |

Adresse à afficher par le site : `checkpoint.ad.jcorp:<port>` (ou `10.2.101.154:<port>`).

## Installation (VM JCORP-APP01)
```sh
# code dans /opt/checkpoint-provisionneur
docker build -t checkpoint-provisionneur /opt/checkpoint-provisionneur
# /etc/checkpoint-provisionneur.env (root, 600) contient DATABASE_URL=...
docker run -d --name checkpoint-provisionneur --restart unless-stopped \
  --network dokploy-network --env-file /etc/checkpoint-provisionneur.env \
  -p 9105:9105 -v /var/run/docker.sock:/var/run/docker.sock -v /srv/checkpoint:/srv/checkpoint \
  checkpoint-provisionneur
```
Le réseau overlay `dokploy-network` est `attachable` : un conteneur simple peut y joindre PostgreSQL par son nom
de service Swarm, sans publier le port de la base.

Variables : `DATABASE_URL` (obligatoire), `CP_RACINE` (défaut `/srv/checkpoint`), `CP_RAM_MAX_MO` (défaut 3072).

## Métriques Prometheus (port 9105, `/metrics`)
`metriques.py` lit la base à chaque collecte : commandes, revenu mensuel, clients, tickets, catalogue, et pour
**chaque serveur** non supprimé une série `checkpoint_serveur_*` (statut, CPU, RAM, joueurs) étiquetée par
`serveur`, `nom`, `jeu`, `client`. Un serveur commandé apparaît donc seul dans Grafana. Les panneaux sont
intégrés au tableau Grafana « JCorp — Supervision de l'infrastructure » ; `supervision/tableau.py` génère les
sections Checkpoint (`checkpoint.json`), `supervision/prometheus-jobs.yml` contient les tâches Prometheus.

## Limites
- FiveM exige une clé de licence Cfx.re gratuite (`configuration.licence`, à créer sur keymaster.fivem.net) ;
  sans clé le serveur passe en `erreur`.
- Unturned et Garry's Mod téléchargent plusieurs Go via SteamCMD au premier démarrage (statut `installation`).
- Mémoire limitée à 3 Go par serveur ; la VM a 10 Go au total, il n'y a pas de contrôle de capacité globale.
- Le socket Docker donne au provisionneur un accès root à l'hôte : il ne doit tourner que sur cette VM.
