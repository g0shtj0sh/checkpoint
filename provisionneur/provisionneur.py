#!/usr/bin/env python3
"""Provisionneur Checkpoint : transforme les lignes de la base (tables serveurs,
serveur_commandes) en vrais conteneurs Docker de serveurs de jeu, et remonte
journal + statistiques vers la base.

Fonctionnement : une boucle principale (toutes les 2 s) lance les créations et
traite les commandes dans des threads (une erreur sur un serveur ne bloque pas
les autres) ; un second thread (toutes les 5 s) remonte logs, stats et statuts.
"""
import json
import secrets
import os
import re
import shutil
import socket
import struct
import subprocess
import threading
import time
import traceback
import urllib.request
from datetime import datetime, timezone

import psycopg

import api
import metriques

DATABASE_URL = os.environ["DATABASE_URL"]
RACINE = os.environ.get("CP_RACINE", "/srv/checkpoint")       # volumes des serveurs (même chemin hôte/conteneur)
ETAT = os.path.join(RACINE, ".etat")                          # curseurs de logs
HOTE = os.environ.get("CP_HOTE", "172.17.0.1")  # passerelle Docker : les ports publiés des serveurs y répondent
RAM_MAX = int(os.environ.get("CP_RAM_MAX_MO", "3072"))
JOURNAL_MAX = 1000

# Plages de ports et paramètres par jeu.
#   pas : nombre de ports consécutifs réservés par serveur
#   ports : liste (décalage, port interne, protocoles)
JEUX = {
    "minecraft": dict(plage=(25565, 25599), pas=1, image="itzg/minecraft-server:latest", monte="/data",
                      ports=[(0, 25565, ("tcp",))], pret=r"Done \(\d"),
    "fivem": dict(plage=(30120, 30139), pas=1, image="spritsail/fivem:latest", monte="/config",
                  ports=[(0, 30120, ("tcp", "udp"))], pret=r"(Authenticated with cfx\.re|Started resource)"),
    "unturned": dict(plage=(27015, 27034), pas=2, image="checkpoint-steam", monte="/data",
                     ports=[(0, 27015, ("tcp", "udp")), (1, 27016, ("udp",))], pret=r"(Loading level: 100|Successfully connected|Game server)"),
    "garrys-mod": dict(plage=(27100, 27119), pas=1, image="checkpoint-steam", monte="/data",
                       ports=[(0, 27015, ("tcp", "udp"))], pret=r"Executing dedicated server config file"),
}

verrou = threading.Lock()
en_cours = set()          # ids en cours de traitement (création / commande)


def log(*a):
    print(datetime.now().strftime("%H:%M:%S"), *a, flush=True)


def connexion():
    return psycopg.connect(DATABASE_URL, autocommit=True)


def sh(args, timeout=120, entree=None):
    """Lance une commande docker, renvoie (code, sortie)."""
    try:
        p = subprocess.run(args, capture_output=True, text=True, timeout=timeout, input=entree)
        return p.returncode, (p.stdout + p.stderr).strip()
    except subprocess.TimeoutExpired:
        return 124, "délai dépassé"


def nom_conteneur(sid):
    return f"cp-{sid}"


def etat_conteneur(sid):
    code, out = sh(["docker", "inspect", nom_conteneur(sid), "--format",
                    "{{.State.Status}}|{{.State.ExitCode}}|{{if .State.Health}}{{.State.Health.Status}}{{end}}|{{.State.OOMKilled}}|{{.RestartCount}}"])
    if code != 0:
        return None
    st, ex, sante, oom, redem = out.strip().split("|")
    return dict(statut=st, code=int(ex), sante=sante, oom=oom == "true", redemarrages=int(redem or 0))


# ---------------------------------------------------------------- serveur qui plante en boucle
# Docker relance un conteneur qui plante (--restart unless-stopped). Si le jeu plante dès le démarrage
# (monde illisible, mod cassé, fichier mal réglé...), il tournerait en rond sans fin et le client verrait
# « Installation » pour toujours. Au-delà de PLANTAGES_MAX plantages en PLANTAGES_FENETRE secondes,
# on arrête le serveur et on affiche la dernière erreur.
PLANTAGES_MAX, PLANTAGES_FENETRE = 3, 600
plantages = {}  # sid -> (dernier RestartCount vu, [horodatages des plantages])
MOTIF_ERREUR = re.compile(r"exception|error|erreur|fatal|failed|cannot|could not|unable", re.I)


def surveiller_plantages(cur, sid, e):
    vu, dates = plantages.get(sid, (e["redemarrages"], []))
    maintenant = time.time()
    if e["redemarrages"] > vu:
        dates = dates + [maintenant] * (e["redemarrages"] - vu)
    dates = [d for d in dates if maintenant - d < PLANTAGES_FENETRE]
    plantages[sid] = (e["redemarrages"], dates)
    if len(dates) < PLANTAGES_MAX:
        return False
    sh(["docker", "stop", "-t", "10", nom_conteneur(sid)], timeout=40)
    plantages[sid] = (e["redemarrages"], [])
    cur.execute("SELECT ligne FROM serveur_journal WHERE serveur=%s ORDER BY id DESC LIMIT 300", (sid,))
    cause = next((l for (l,) in cur.fetchall() if MOTIF_ERREUR.search(l) and not l.lstrip().startswith("at ")), None)
    msg = f"Le serveur a planté {len(dates)} fois au démarrage : il a été arrêté pour ne pas tourner en boucle."
    if cause:
        msg += " Dernière erreur : " + re.sub(r"^\[[^\]]*\]\s*", "", cause)[:220].rstrip(".") + "."
    msg += " Corrigez la cause (console, Fichiers, Réglages) puis démarrez-le."
    maj(cur, sid, statut="erreur", message=msg, cpu_pct=0, ram_utilisee_mo=0, joueurs=None)
    journal(cur, sid, "[checkpoint] " + msg)
    return True


def maj(cur, sid, _si=None, **champs):
    """Met à jour la ligne ; avec _si, seulement si le statut n'a pas changé entre-temps."""
    cols = ", ".join(f"{k}=%s" for k in champs)
    garde = " AND statut=%s" if _si else ""
    cur.execute(f"UPDATE serveurs SET {cols}, maj_le=now() WHERE id=%s{garde}",
                (*champs.values(), sid, *([_si] if _si else [])))


def journal(cur, sid, ligne):
    cur.execute("INSERT INTO serveur_journal(serveur, ligne) VALUES (%s, %s)", (sid, ligne[:2000]))


# ---------------------------------------------------------------- création
def port_libre(cur, jeu):
    cfg = JEUX[jeu]
    cur.execute("SELECT port FROM serveurs WHERE port IS NOT NULL AND statut <> 'supprime'")
    pris = {r[0] for r in cur.fetchall()}
    for p in range(cfg["plage"][0], cfg["plage"][1] + 1, cfg["pas"]):
        bloc = set(range(p, p + cfg["pas"]))
        if bloc & pris or p + cfg["pas"] - 1 > cfg["plage"][1]:
            continue
        # vérifie aussi qu'aucun conteneur ne publie déjà ce port sur l'hôte
        code, out = sh(["docker", "ps", "-a", "--format", "{{.Ports}}"])
        if any(re.search(rf":{q}->", out) for q in bloc):
            continue
        return p
    return None


def creer(sid):
    plantages.pop(sid, None)  # nouveau conteneur : compteur de plantages remis à zéro
    with connexion() as c, c.cursor() as cur:
        cur.execute("SELECT jeu, nom, configuration, ram_mo, joueurs_max, port FROM serveurs WHERE id=%s", (sid,))
        jeu, nom, conf, ram, jmax, port = cur.fetchone()
        conf = conf or {}
        if isinstance(conf, str):
            conf = json.loads(conf)
        cfg = JEUX[jeu]
        try:
            if port is None:
                port = port_libre(cur, jeu)
                if port is None:
                    maj(cur, sid, statut="erreur", message="Aucun port libre pour ce jeu (plage pleine).")
                    return
                maj(cur, sid, port=port)
            limite = min(int(ram or 1024), RAM_MAX)
            dossier = os.path.join(RACINE, sid)
            os.makedirs(dossier, exist_ok=True)
            if jeu == "fivem" and not licence_ok(conf):
                # FiveM sans clé : fichiers préparés (le client peut déjà les modifier), conteneur créé
                # seulement quand la clé est saisie dans Paramètres (route fivem/licence -> statut creation)
                preparer_fivem(dossier, nom, jmax)
                maj(cur, sid, statut="arrete", conteneur=None, message=MSG_LICENCE)
                journal(cur, sid, "[checkpoint] Fichiers du serveur préparés. " + MSG_LICENCE)
                return
            maj(cur, sid, statut="installation", conteneur=nom_conteneur(sid),
                message="Téléchargement de l'image et installation du serveur…")
            journal(cur, sid, f"[checkpoint] Création du conteneur {nom_conteneur(sid)} ({cfg['image']}), port {port}")
            sh(["docker", "rm", "-f", nom_conteneur(sid)])
            args = ["docker", "run", "-d", "--name", nom_conteneur(sid), "--restart", "unless-stopped",
                    "--memory", f"{limite}m", "--label", "checkpoint.serveur=" + sid,
                    "-v", f"{dossier}:{cfg['monte']}", "-i"]
            for dec, interne, protos in cfg["ports"]:
                for pr in protos:
                    args += ["-p", f"{port + dec}:{interne}/{pr}"]
            env = {}
            if jeu == "minecraft":
                env = dict(EULA="TRUE", TYPE=(conf.get("type") or "PAPER").upper(), MEMORY=f"{max(512, int(limite * 0.75))}M",
                           ENABLE_RCON="true", MAX_PLAYERS=str(jmax or 10), MOTD=nom or "Checkpoint",
                           VERSION=conf.get("version") or "LATEST")
            elif jeu == "fivem":
                env = dict(LICENSE_KEY=conf["licence"].strip())
                preparer_fivem(dossier, nom, jmax)
            else:  # image Steam Checkpoint (SteamCMD), voir steam/
                env = dict(JEU=jeu, JOUEURS=str(jmax or 16), NOM=nom or "Checkpoint")
            for k, v in env.items():
                args += ["-e", f"{k}={v}"]
            args.append(cfg["image"])
            code, out = sh(args, timeout=1800)
            if code != 0:
                raise RuntimeError(out[-500:])
            log(sid, "conteneur lancé")
        except Exception as e:
            log(sid, "échec création", e)
            maj(cur, sid, statut="erreur", message=f"Échec de la création : {str(e)[:400]}")


# ---------------------------------------------------------------- commandes
def console(sid, jeu, cmd):
    n = nom_conteneur(sid)
    if jeu == "minecraft":
        return sh(["docker", "exec", n, "rcon-cli", cmd], timeout=30)
    if jeu == "garrys-mod":
        return rcon_source(sid, cmd)
    if jeu == "unturned":
        # steam/demarrer.sh fait lire ce fichier au serveur (tail -F) : une ligne = une commande
        with open(os.path.join(RACINE, sid, ".console"), "a", encoding="utf-8") as f:
            f.write(" ".join(cmd.split()) + "\n")
        return 0, "Commande envoyée à la console du serveur."
    if jeu == "fivem":
        return rcon_fivem(sid, cmd)
    return 1, "Console non disponible pour ce jeu."


MSG_LICENCE = ("Clé de licence FiveM manquante : ajoutez-la dans l'onglet Paramètres du serveur "
               "(gratuite sur portal.cfx.re) pour le démarrer.")


def licence_ok(conf):
    return bool(re.fullmatch(r"cfxk_\w+|\w{20,}", str((conf or {}).get("licence") or "").strip()))


def lire_cfg_fivem(dossier):
    p = os.path.join(dossier, "server.cfg")
    return open(p, encoding="utf-8", errors="replace").read() if os.path.isfile(p) else ""


def preparer_fivem(dossier, nom, jmax):
    """Première création : copie la configuration par défaut de l'image puis la personnalise
    (mot de passe RCON propre au serveur, nom, places). L'image ne recopie rien si le dossier n'est pas vide."""
    if os.path.isfile(os.path.join(dossier, "server.cfg")):
        return
    code, out = sh(["docker", "run", "--rm", "--entrypoint", "sh", "-v", f"{dossier}:/config",
                    JEUX["fivem"]["image"], "-c", "cp -r /opt/cfx-server-data/. /config/"], timeout=600)
    if code != 0:
        raise RuntimeError("copie de la configuration FiveM : " + out[-300:])
    cfg = lire_cfg_fivem(dossier)
    mdp = secrets.token_hex(12)
    nom = re.sub(r'["\\;\n\r]', "", nom or "Checkpoint")[:80]
    jmax = max(1, min(int(jmax or 32), 48))
    cfg = re.sub(r"(?m)^set rcon_password .*$", f'set rcon_password "{mdp}"', cfg)
    cfg = re.sub(r"(?m)^sv_maxclients .*$", f"sv_maxclients {jmax}", cfg)
    cfg = re.sub(r"(?m)^#?\s*sv_hostname .*$", "", cfg)
    cfg += (f'\n# Réglages Checkpoint (modifiables dans l\'onglet Réglages du panel)\nsv_hostname "{nom}"\n'
            f'sets sv_projectName "{nom}"\nsets sv_projectDesc "Serveur hébergé par Checkpoint"\nsets locale "fr-FR"\n'
            'sets tags "checkpoint"\nset onesync on\n')
    with open(os.path.join(dossier, "server.cfg"), "w", encoding="utf-8") as f:
        f.write(cfg)


def rcon_fivem(sid, cmd):
    """RCON de FiveM : paquet UDP « rcon <mot de passe> <commande> » sur le port du jeu,
    réponse en un ou plusieurs paquets « print … ». Mot de passe lu dans server.cfg."""
    try:
        m = re.search(r'(?m)^\s*set\s+rcon_password\s+"?([^"\s]+)"?', lire_cfg_fivem(os.path.join(RACINE, sid)))
        if not m:
            return 1, "rcon_password absent de server.cfg : la console du panel ne peut pas joindre le serveur."
        with connexion() as c, c.cursor() as cur:
            cur.execute("SELECT port FROM serveurs WHERE id=%s", (sid,))
            port = cur.fetchone()[0]
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as so:
            so.settimeout(3)
            so.sendto(b"\xff\xff\xff\xffrcon " + m.group(1).encode() + b" " + cmd.encode("utf-8"), (HOTE, port))
            sortie = []
            try:
                while True:
                    d, _ = so.recvfrom(65535)
                    sortie.append(d[4:].decode("utf-8", "replace").removeprefix("print "))
                    so.settimeout(0.4)
            except socket.timeout:
                pass
        if not sortie:
            return 1, "Pas de réponse du serveur (arrêté ou en démarrage ?)."
        txt = re.sub(r"\^\d", "", "".join(sortie)).strip()
        if "Invalid password" in txt:
            return 1, "Mot de passe RCON refusé (rcon_password modifié sans redémarrer ?)."
        return 0, txt or "Commande exécutée."
    except Exception as e:
        return 1, f"Console injoignable : {e}"


def joueurs_fivem(sid):
    """Nombre de joueurs connectés, via /players.json que FiveM sert sur son port TCP."""
    try:
        with connexion() as c, c.cursor() as cur:
            cur.execute("SELECT port FROM serveurs WHERE id=%s", (sid,))
            port = cur.fetchone()[0]
        with urllib.request.urlopen(f"http://{HOTE}:{port}/players.json", timeout=4) as r:
            return len(json.load(r))
    except Exception:
        return None


def rcon_source(sid, cmd):
    """Console distante Source (RCON) de Garry's Mod ; mot de passe tiré au démarrage par steam/demarrer.sh."""
    try:
        mdp = open(os.path.join(RACINE, sid, ".rcon"), encoding="utf-8").read().strip()
        with connexion() as c, c.cursor() as cur:
            cur.execute("SELECT port FROM serveurs WHERE id=%s", (sid,))
            port = cur.fetchone()[0]
        with socket.create_connection((HOTE, port), timeout=8) as so:
            def envoyer(i, t, corps):
                b = corps.encode() + bytes(2)
                so.sendall(struct.pack("<iii", len(b) + 8, i, t) + b)

            def recevoir():
                n = struct.unpack("<i", so.recv(4))[0]
                d = b""
                while len(d) < n:
                    d += so.recv(n - len(d))
                i, t = struct.unpack("<ii", d[:8])
                return i, t, d[8:-2].decode("utf-8", "replace")

            envoyer(1, 3, mdp)
            while True:
                i, t, _ = recevoir()
                if t == 2:
                    break
            if i == -1:
                return 1, "Mot de passe RCON refusé."
            envoyer(2, 2, cmd)
            envoyer(3, 2, "")  # marqueur de fin de réponse
            sortie = []
            while True:
                i, t, corps = recevoir()
                if i == 3:
                    break
                sortie.append(corps)
            return 0, "".join(sortie).strip() or "Commande exécutée."
    except Exception as e:
        return 1, f"Console injoignable : {e}"


def sauver_avant_arret(sid, jeu):
    """Unturned ne sauvegarde pas le monde quand Docker l'arrête : on lui envoie « save » avant."""
    if jeu == "unturned" and (etat_conteneur(sid) or {}).get("statut") == "running":
        console(sid, jeu, "save")
        time.sleep(5)


def commande(cid, sid, action, arg):
    with connexion() as c, c.cursor() as cur:
        cur.execute("SELECT jeu FROM serveurs WHERE id=%s", (sid,))
        jeu = cur.fetchone()[0]
        n = nom_conteneur(sid)
        ok, res = True, ""
        try:
            if action in ("demarrer", "redemarrer", "console") and jeu == "fivem":
                cur.execute("SELECT configuration FROM serveurs WHERE id=%s", (sid,))
                conf = cur.fetchone()[0] or {}
                if not licence_ok(conf if isinstance(conf, dict) else json.loads(conf)):
                    # pas d'erreur sur le serveur : il reste arrêté, le client est guidé vers Paramètres
                    journal(cur, sid, "[checkpoint] " + MSG_LICENCE)
                    cur.execute("UPDATE serveur_commandes SET statut='erreur', resultat=%s, traite_le=now() WHERE id=%s",
                                (MSG_LICENCE, cid))
                    return
            if action == "demarrer":
                maj(cur, sid, statut="demarrage", message=None)
                code, res = sh(["docker", "start", n])
                ok = code == 0
            elif action == "arreter":
                maj(cur, sid, statut="arret")
                sauver_avant_arret(sid, jeu)
                code, res = sh(["docker", "stop", "-t", "60", n], timeout=90)
                ok = code == 0
                if ok:
                    maj(cur, sid, statut="arrete", cpu_pct=0, ram_utilisee_mo=0, joueurs=None)
            elif action == "redemarrer":
                maj(cur, sid, statut="demarrage", message=None)
                sauver_avant_arret(sid, jeu)
                code, res = sh(["docker", "restart", "-t", "60", n], timeout=120)
                ok = code == 0
            elif action == "console":
                code, res = console(sid, jeu, arg or "")
                ok = code == 0
                journal(cur, sid, f"> {arg}")
                for l in (res or "(pas de réponse)").splitlines()[:50]:
                    journal(cur, sid, l)
            elif action == "supprimer":
                maj(cur, sid, statut="suppression")
                sh(["docker", "rm", "-f", "-v", n], timeout=90)
                shutil.rmtree(os.path.join(RACINE, sid), ignore_errors=True)
                try:
                    os.remove(os.path.join(ETAT, sid))
                except FileNotFoundError:
                    pass
                ok = etat_conteneur(sid) is None
                res = "Conteneur et données supprimés." if ok else "Suppression incomplète."
                if ok:
                    maj(cur, sid, statut="supprime", port=None, cpu_pct=None, ram_utilisee_mo=None, joueurs=None,
                        message="Serveur supprimé.")
        except Exception as e:
            ok, res = False, str(e)
        if not ok and action in ("demarrer", "arreter", "redemarrer"):
            maj(cur, sid, statut="erreur", message=f"Échec de l'action {action} : {res[:300]}")
        cur.execute("UPDATE serveur_commandes SET statut=%s, resultat=%s, traite_le=now() WHERE id=%s",
                    ("faite" if ok else "erreur", (res or "")[:4000], cid))
        log(sid, action, "ok" if ok else "erreur")


# ---------------------------------------------------------------- remontée
def lire_curseur(sid):
    try:
        with open(os.path.join(ETAT, sid)) as f:
            return f.read().strip()
    except FileNotFoundError:
        return None


def remonter_logs(cur, sid, jeu, statut):
    curseur = lire_curseur(sid)
    args = ["docker", "logs", "--timestamps", nom_conteneur(sid)]
    args += ["--since", curseur] if curseur else ["--tail", "500"]
    code, out = sh(args, timeout=20)
    if code != 0 or not out:
        return
    nouvelles, dernier = [], curseur
    for l in out.splitlines():
        ts, _, txt = l.partition(" ")
        if curseur and ts <= curseur:
            continue
        dernier = ts
        txt = re.sub(r"\x1b\[[0-9;]*[A-Za-z]", "", txt).rstrip()
        # the provisioner's own RCON polls (player count) are noise for the customer: keep them out
        if "Thread RCON Client" in txt:
            continue
        if txt:
            nouvelles.append(txt)
    if nouvelles:
        with cur.connection.transaction():
            cur.executemany("INSERT INTO serveur_journal(serveur, ligne) VALUES (%s, %s)",
                            [(sid, t[:2000]) for t in nouvelles[-JOURNAL_MAX:]])
            cur.execute("""DELETE FROM serveur_journal WHERE serveur=%s AND id <
                           (SELECT id FROM serveur_journal WHERE serveur=%s ORDER BY id DESC OFFSET %s LIMIT 1)""",
                        (sid, sid, JOURNAL_MAX - 1))
        # FiveM : clé refusée par Cfx.re -> le serveur redémarrerait en boucle ; on l'arrête avec un message clair
        if jeu == "fivem" and statut != "erreur" and any("Could not authenticate server license key" in t for t in nouvelles):
            sh(["docker", "stop", "-t", "5", nom_conteneur(sid)], timeout=30)
            maj(cur, sid, statut="erreur", cpu_pct=0, ram_utilisee_mo=0, joueurs=None,
                message="Clé de licence FiveM refusée par Cfx.re. Saisissez une clé valide (portal.cfx.re) "
                        "dans l'onglet Réglages : le serveur sera recréé avec ses fichiers.")
            statut = "erreur"
        pret = JEUX[jeu]["pret"]
        if statut in ("installation", "demarrage") and pret and any(re.search(pret, t) for t in nouvelles):
            maj(cur, sid, _si=statut, statut="en_ligne", message=None)
    if dernier:
        with open(os.path.join(ETAT, sid), "w") as f:
            f.write(dernier)


def stats_globales():
    code, out = sh(["docker", "stats", "--no-stream", "--format", "{{.Name}}|{{.CPUPerc}}|{{.MemUsage}}"], timeout=30)
    res = {}
    for l in out.splitlines():
        try:
            n, cpu, mem = l.split("|")
            v, u = re.match(r"([\d.]+)\s*([KMGT]?i?B)", mem).groups()
            mult = {"B": 1 / 1048576, "KiB": 1 / 1024, "MiB": 1, "GiB": 1024, "TiB": 1048576}.get(u, 1)
            res[n] = (float(cpu.rstrip("%") or 0), int(float(v) * mult))
        except Exception:
            pass
    return res


def port_ecoute(sid, interne):
    """Vrai si le processus du jeu écoute sur son port interne (lecture de /proc/net/*)."""
    code, out = sh(["docker", "exec", nom_conteneur(sid), "cat", "/proc/net/udp", "/proc/net/tcp",
                    "/proc/net/udp6", "/proc/net/tcp6"], timeout=10)
    return f":{interne:04X} " in out


def joueurs_mc(sid):
    code, out = sh(["docker", "exec", nom_conteneur(sid), "rcon-cli", "list"], timeout=10)
    m = re.search(r"There are (\d+)", out)
    return int(m.group(1)) if m else None


def boucle_remontee():
    while True:
        try:
            with connexion() as c, c.cursor() as cur:
                cur.execute("""SELECT id, jeu, statut FROM serveurs
                               WHERE statut IN ('installation','en_ligne','demarrage','arrete','erreur') AND conteneur IS NOT NULL""")
                lignes = cur.fetchall()
                stats = stats_globales() if lignes else {}
                for sid, jeu, statut in lignes:
                    if sid in en_cours:
                        continue
                    try:
                        remonter_logs(cur, sid, jeu, statut)
                        e = etat_conteneur(sid)
                        if e is None:
                            if statut != "erreur":
                                maj(cur, sid, _si=statut, statut="erreur", message="Le conteneur du serveur est introuvable.")
                            continue
                        if surveiller_plantages(cur, sid, e):
                            continue
                        if e["statut"] == "running":
                            cpu, ram = stats.get(nom_conteneur(sid), (None, None))
                            champs = dict(cpu_pct=cpu, ram_utilisee_mo=ram)
                            # jeux LinuxGSM : prêt quand SteamCMD a fini et que le jeu écoute sur son port
                            if (JEUX[jeu]["pret"] is None and statut in ("installation", "demarrage")
                                    and port_ecoute(sid, JEUX[jeu]["ports"][0][1])):
                                champs.update(statut="en_ligne", message=None)
                            # retour à en_ligne après un démarrage d'un jeu sans motif « prêt » ni healthcheck
                            if statut in ("arrete", "erreur"):
                                champs.update(statut="demarrage")
                            if jeu == "minecraft" and statut == "en_ligne":
                                champs["joueurs"] = joueurs_mc(sid)
                            elif jeu == "fivem" and statut == "en_ligne":
                                champs["joueurs"] = joueurs_fivem(sid)
                            maj(cur, sid, _si=statut, **champs)
                        elif e["statut"] in ("exited", "dead") and statut in ("installation", "en_ligne", "demarrage"):
                            if e["code"] in (0, 143) and not e["oom"]:
                                maj(cur, sid, _si=statut, statut="arrete", cpu_pct=0, ram_utilisee_mo=0, joueurs=None,
                                    message="Le serveur s'est arrêté.")
                            else:
                                msg = ("Mémoire insuffisante : le serveur a dépassé sa limite de RAM." if e["oom"]
                                       else f"Le serveur s'est arrêté en erreur (code {e['code']}). Consultez la console.")
                                maj(cur, sid, _si=statut, statut="erreur", message=msg, cpu_pct=0, ram_utilisee_mo=0, joueurs=None)
                    except Exception as ex:
                        log(sid, "remontée :", ex)
        except Exception:
            traceback.print_exc()
        time.sleep(5)


# ---------------------------------------------------------------- boucle principale
def tache(sid, fn, *a):
    def run():
        try:
            fn(*a)
        except Exception:
            traceback.print_exc()
        finally:
            with verrou:
                en_cours.discard(sid)
    with verrou:
        if sid in en_cours:
            return False
        en_cours.add(sid)
    threading.Thread(target=run, daemon=True).start()
    return True


def main():
    os.makedirs(ETAT, exist_ok=True)
    log("Provisionneur Checkpoint démarré")
    threading.Thread(target=boucle_remontee, daemon=True).start()
    metriques.demarrer(DATABASE_URL, RAM_MAX, int(os.environ.get("CP_METRIQUES_PORT", "9105")))
    log("Métriques Prometheus sur :9105/metrics")
    api.demarrer(DATABASE_URL, RACINE, sh)
    log("API interne sur :9106 (réseau Docker seulement)")
    while True:
        try:
            with connexion() as c, c.cursor() as cur:
                cur.execute("SELECT id FROM serveurs WHERE statut='creation' ORDER BY cree_le")
                for (sid,) in cur.fetchall():
                    tache(sid, creer, sid)
                # plus ancienne commande en attente de chaque serveur (ordre respecté)
                cur.execute("""SELECT DISTINCT ON (serveur) id, serveur, action, argument FROM serveur_commandes
                               WHERE statut='en_attente' ORDER BY serveur, id""")
                for cid, sid, action, arg in cur.fetchall():
                    tache(sid, commande, cid, sid, action, arg)
        except Exception:
            traceback.print_exc()
        time.sleep(2)


if __name__ == "__main__":
    main()
