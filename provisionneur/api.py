"""API interne du provisionneur (port 9106, jamais publié hors du réseau Docker).

Le site la joint par http://checkpoint-provisionneur:9106 sur dokploy-network. Chaque requête porte la clé
`X-Cle`, générée au premier démarrage et rangée dans la table `cle_interne` : le site la lit en base, où il a
déjà accès, et aucune clé n'apparaît dans le code ni dans Dokploy.

Fonctions : gestionnaire de fichiers (dossier du serveur seulement), sauvegardes, réglages propres à chaque
jeu, extensions Minecraft (Modrinth). Tous les chemins sont résolus puis vérifiés : impossible de sortir du
dossier du serveur, même par un lien symbolique.
"""
import base64
import json
import os
import re
import secrets
import shutil
import tarfile
import threading
import time
import traceback
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import psycopg

UID = 1000                      # utilisateur des images itzg et LinuxGSM
LIRE_MAX = 2 * 1024 * 1024      # édition en ligne : 2 Mo au plus
ENVOI_MAX = 50 * 1024 * 1024    # téléversement : 50 Mo au plus
SAUV_MAX = 5                    # sauvegardes gardées par serveur
ID_OK = re.compile(r"^(mc|fm|ut|gm)-[0-9a-f]{6}$")
UA = "Checkpoint-BTS-SIO/1.0 (projet etudiant)"


class Erreur(Exception):
    def __init__(self, code, msg):
        super().__init__(msg)
        self.code = code


# ------------------------------------------------------------------ outils
def cle(database_url):
    with psycopg.connect(database_url, autocommit=True) as c, c.cursor() as cur:
        cur.execute("CREATE TABLE IF NOT EXISTS cle_interne (nom TEXT PRIMARY KEY, valeur TEXT NOT NULL)")
        cur.execute("INSERT INTO cle_interne VALUES ('provisionneur', %s) ON CONFLICT (nom) DO NOTHING",
                    (secrets.token_urlsafe(32),))
        cur.execute("SELECT valeur FROM cle_interne WHERE nom='provisionneur'")
        return cur.fetchone()[0]


def chemin(racine, sid, rel):
    """Chemin absolu sûr dans le dossier du serveur, ou Erreur."""
    base = os.path.realpath(os.path.join(racine, sid))
    rel = (rel or "/").replace("\\", "/")
    if "\x00" in rel:
        raise Erreur(400, "Chemin invalide")
    p = os.path.realpath(os.path.join(base, rel.lstrip("/")))
    if p != base and not p.startswith(base + os.sep):
        raise Erreur(403, "Chemin hors du dossier du serveur")
    return base, p


def relatif(base, p):
    r = os.path.relpath(p, base).replace(os.sep, "/")
    return "/" if r == "." else "/" + r


def chown(p):
    try:
        os.chown(p, UID, UID)
    except OSError:
        pass


def chown_r(p):
    chown(p)
    for d, ds, fs in os.walk(p):
        for n in ds + fs:
            chown(os.path.join(d, n))


def taille_dossier(p):
    t = 0
    for d, _, fs in os.walk(p):
        for f in fs:
            try:
                t += os.lstat(os.path.join(d, f)).st_size
            except OSError:
                pass
    return t


def http_json(url, timeout=20):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode())


def telecharger_vers(url, dest, max_octets=200 * 1024 * 1024):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    tmp = dest + ".part"
    with urllib.request.urlopen(req, timeout=60) as r, open(tmp, "wb") as f:
        n = 0
        while True:
            b = r.read(65536)
            if not b:
                break
            n += len(b)
            if n > max_octets:
                raise Erreur(413, "Fichier trop volumineux")
            f.write(b)
    os.replace(tmp, dest)
    chown(dest)


# ------------------------------------------------------------------ fichiers
def f_liste(ctx, d):
    base, p = chemin(ctx.racine, ctx.sid, d.get("chemin"))
    if not os.path.isdir(p):
        raise Erreur(404, "Dossier introuvable")
    out = []
    with os.scandir(p) as it:
        for e in it:
            try:
                st = e.stat(follow_symlinks=False)
            except OSError:
                continue
            out.append(dict(nom=e.name, dossier=e.is_dir(follow_symlinks=False), lien=e.is_symlink(),
                            taille=st.st_size, modifie=int(st.st_mtime)))
    out.sort(key=lambda x: (not x["dossier"], x["nom"].lower()))
    return dict(chemin=relatif(base, p), elements=out[:2000], tronque=len(out) > 2000)


def f_lire(ctx, d):
    base, p = chemin(ctx.racine, ctx.sid, d.get("chemin"))
    if not os.path.isfile(p):
        raise Erreur(404, "Fichier introuvable")
    if os.path.getsize(p) > LIRE_MAX:
        raise Erreur(413, "Fichier trop gros pour l'éditeur (2 Mo au plus) : téléchargez-le")
    with open(p, "rb") as f:
        b = f.read()
    if b"\x00" in b[:8192]:
        raise Erreur(415, "Fichier binaire : téléchargez-le pour l'ouvrir")
    return dict(chemin=relatif(base, p), contenu=b.decode("utf-8", errors="replace"))


def f_ecrire(ctx, d):
    base, p = chemin(ctx.racine, ctx.sid, d.get("chemin"))
    if p == base or os.path.isdir(p):
        raise Erreur(400, "Chemin de fichier attendu")
    contenu = d.get("contenu")
    if not isinstance(contenu, str) or len(contenu.encode()) > LIRE_MAX:
        raise Erreur(413, "Contenu absent ou trop gros (2 Mo au plus)")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    tmp = p + ".cp-tmp"
    with open(tmp, "w", encoding="utf-8", newline="") as f:
        f.write(contenu)
    os.replace(tmp, p)
    chown(p)
    return dict(ok=True)


def f_dossier(ctx, d):
    base, p = chemin(ctx.racine, ctx.sid, d.get("chemin"))
    if os.path.exists(p):
        raise Erreur(409, "Ce nom existe déjà")
    os.makedirs(p)
    chown(p)
    return dict(ok=True)


def f_renommer(ctx, d):
    base, a = chemin(ctx.racine, ctx.sid, d.get("de"))
    _, b = chemin(ctx.racine, ctx.sid, d.get("vers"))
    if a == base or b == base:
        raise Erreur(400, "Opération impossible sur la racine")
    if not os.path.lexists(a):
        raise Erreur(404, "Élément introuvable")
    if os.path.lexists(b):
        raise Erreur(409, "La destination existe déjà")
    os.makedirs(os.path.dirname(b), exist_ok=True)
    os.rename(a, b)
    return dict(ok=True)


def f_supprimer(ctx, d):
    n = 0
    for c in (d.get("chemins") or [])[:200]:
        base, p = chemin(ctx.racine, ctx.sid, c)
        if p == base:
            raise Erreur(400, "La racine ne peut pas être supprimée")
        if os.path.isdir(p) and not os.path.islink(p):
            shutil.rmtree(p)
        elif os.path.lexists(p):
            os.remove(p)
        n += 1
    return dict(ok=True, supprimes=n)


def f_televerser(ctx, d):
    base, p = chemin(ctx.racine, ctx.sid, d.get("chemin"))
    if p == base or os.path.isdir(p):
        raise Erreur(400, "Chemin de fichier attendu")
    try:
        b = base64.b64decode(d.get("base64") or "", validate=True)
    except Exception:
        raise Erreur(400, "Contenu illisible")
    if len(b) > ENVOI_MAX:
        raise Erreur(413, "Fichier trop gros (50 Mo au plus)")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "wb") as f:
        f.write(b)
    chown(p)
    return dict(ok=True, taille=len(b))


def f_archiver(ctx, d):
    base, dossier = chemin(ctx.racine, ctx.sid, d.get("dossier") or "/")
    noms = d.get("chemins") or []
    if not noms:
        raise Erreur(400, "Rien à compresser")
    dest = os.path.join(dossier, f"archive-{time.strftime('%Y%m%d-%H%M%S')}.tar.gz")
    with tarfile.open(dest, "w:gz") as t:
        for c in noms[:200]:
            _, p = chemin(ctx.racine, ctx.sid, c)
            t.add(p, arcname=os.path.relpath(p, dossier))
    chown(dest)
    return dict(ok=True, archive=relatif(base, dest))


def f_extraire(ctx, d):
    base, p = chemin(ctx.racine, ctx.sid, d.get("chemin"))
    if not os.path.isfile(p):
        raise Erreur(404, "Archive introuvable")
    dest = os.path.dirname(p)
    if p.endswith(".zip"):
        import zipfile
        with zipfile.ZipFile(p) as z:
            for m in z.namelist():
                chemin(ctx.racine, ctx.sid, relatif(base, os.path.join(dest, m)))
            z.extractall(dest)
    else:
        with tarfile.open(p) as t:
            t.extractall(dest, filter="data")
    chown_r(dest)
    return dict(ok=True)


# ------------------------------------------------------------------ sauvegardes
def dossier_sauv(ctx):
    d = os.path.join(ctx.racine, ".sauvegardes", ctx.sid)
    os.makedirs(d, exist_ok=True)
    return d


def s_liste(ctx, d):
    out = []
    for n in sorted(os.listdir(dossier_sauv(ctx)), reverse=True):
        p = os.path.join(dossier_sauv(ctx), n)
        if n.endswith(".tar.gz"):
            meta = {}
            try:
                with open(p + ".json") as f:
                    meta = json.load(f)
            except Exception:
                pass
            out.append(dict(id=n[:-7], nom=meta.get("nom") or n[:-7], taille=os.path.getsize(p),
                            cree=int(os.path.getmtime(p)), duree=meta.get("duree")))
        elif n.endswith(".part"):
            out.append(dict(id=n[:-5], nom="Sauvegarde en cours…", taille=os.path.getsize(p),
                            cree=int(os.path.getmtime(p)), en_cours=True))
    return dict(sauvegardes=out, maximum=SAUV_MAX, operation=ctx.etat_sauv.get(ctx.sid))


def _sauvegarder(ctx, ident, nom):
    t0 = time.time()
    dossier = os.path.join(ctx.racine, ctx.sid)
    sd = dossier_sauv(ctx)
    part = os.path.join(sd, ident + ".part")
    mc = ctx.jeu == "minecraft" and ctx.en_marche()
    try:
        if mc:  # monde cohérent : écriture suspendue pendant la copie
            ctx.docker(["exec", ctx.conteneur, "rcon-cli", "save-off"])
            ctx.docker(["exec", ctx.conteneur, "rcon-cli", "save-all flush"])
            time.sleep(2)
        with tarfile.open(part, "w:gz", compresslevel=6) as t:
            t.add(dossier, arcname=".")
        os.replace(part, os.path.join(sd, ident + ".tar.gz"))
        with open(os.path.join(sd, ident + ".tar.gz.json"), "w") as f:
            json.dump(dict(nom=nom, duree=round(time.time() - t0, 1)), f)
        # rotation : on garde les SAUV_MAX plus récentes
        tout = sorted(x for x in os.listdir(sd) if x.endswith(".tar.gz"))
        for vieux in tout[:-SAUV_MAX]:
            for suffixe in ("", ".json"):
                try:
                    os.remove(os.path.join(sd, vieux + suffixe))
                except FileNotFoundError:
                    pass
        ctx.journal(f"[checkpoint] Sauvegarde « {nom} » terminée en {time.time() - t0:.0f} s")
    except Exception as e:
        traceback.print_exc()
        try:
            os.remove(part)
        except FileNotFoundError:
            pass
        ctx.journal(f"[checkpoint] Échec de la sauvegarde : {e}")
    finally:
        if mc:
            ctx.docker(["exec", ctx.conteneur, "rcon-cli", "save-on"])
        ctx.etat_sauv.pop(ctx.sid, None)


def s_creer(ctx, d):
    if ctx.etat_sauv.get(ctx.sid):
        raise Erreur(409, "Une opération de sauvegarde est déjà en cours")
    nom = (d.get("nom") or "").strip()[:60] or time.strftime("Sauvegarde du %d/%m/%Y %H:%M")
    ident = time.strftime("%Y%m%d-%H%M%S")
    ctx.etat_sauv[ctx.sid] = "sauvegarde"
    threading.Thread(target=_sauvegarder, args=(ctx, ident, nom), daemon=True).start()
    return dict(ok=True, id=ident)


def _restaurer(ctx, p, nom):
    dossier = os.path.join(ctx.racine, ctx.sid)
    marche = ctx.en_marche()
    try:
        if marche:
            ctx.docker(["stop", "-t", "60", ctx.conteneur], timeout=90)
        for n in os.listdir(dossier):
            q = os.path.join(dossier, n)
            shutil.rmtree(q) if os.path.isdir(q) and not os.path.islink(q) else os.remove(q)
        with tarfile.open(p) as t:
            t.extractall(dossier, filter="data")
        chown_r(dossier)
        ctx.journal(f"[checkpoint] Sauvegarde « {nom} » restaurée")
    except Exception as e:
        traceback.print_exc()
        ctx.journal(f"[checkpoint] Échec de la restauration : {e}")
    finally:
        if marche:
            ctx.docker(["start", ctx.conteneur])
        ctx.etat_sauv.pop(ctx.sid, None)


def s_restaurer(ctx, d):
    if ctx.etat_sauv.get(ctx.sid):
        raise Erreur(409, "Une opération de sauvegarde est déjà en cours")
    ident = str(d.get("id") or "")
    if not re.fullmatch(r"\d{8}-\d{6}", ident):
        raise Erreur(400, "Sauvegarde inconnue")
    p = os.path.join(dossier_sauv(ctx), ident + ".tar.gz")
    if not os.path.isfile(p):
        raise Erreur(404, "Sauvegarde introuvable")
    nom = ident
    try:
        with open(p + ".json") as f:
            nom = json.load(f).get("nom") or ident
    except Exception:
        pass
    ctx.etat_sauv[ctx.sid] = "restauration"
    threading.Thread(target=_restaurer, args=(ctx, p, nom), daemon=True).start()
    return dict(ok=True)


def s_supprimer(ctx, d):
    ident = str(d.get("id") or "")
    if not re.fullmatch(r"\d{8}-\d{6}", ident):
        raise Erreur(400, "Sauvegarde inconnue")
    for suffixe in (".tar.gz", ".tar.gz.json"):
        try:
            os.remove(os.path.join(dossier_sauv(ctx), ident + suffixe))
        except FileNotFoundError:
            pass
    return dict(ok=True)


# ------------------------------------------------------------------ réglages par jeu
MC_PROPRIETES = {
    "motd": ("texte", 120), "difficulty": ("choix", ["peaceful", "easy", "normal", "hard"]),
    "gamemode": ("choix", ["survival", "creative", "adventure", "spectator"]),
    "pvp": ("bool",), "hardcore": ("bool",), "white-list": ("bool",), "enforce-whitelist": ("bool",),
    "online-mode": ("bool",), "allow-flight": ("bool",), "spawn-monsters": ("bool",), "spawn-animals": ("bool",),
    "allow-nether": ("bool",), "generate-structures": ("bool",), "view-distance": ("entier", 3, 32),
    "simulation-distance": ("entier", 3, 32), "spawn-protection": ("entier", 0, 256),
    "level-seed": ("texte", 64), "level-type": ("choix", ["minecraft:normal", "minecraft:flat", "minecraft:large_biomes", "minecraft:amplified"]),
    "max-world-size": ("entier", 1, 29999984), "player-idle-timeout": ("entier", 0, 1440),
}


def lire_props(p):
    vals, lignes = {}, []
    if os.path.isfile(p):
        with open(p, encoding="utf-8", errors="replace") as f:
            lignes = f.read().splitlines()
    for l in lignes:
        if "=" in l and not l.lstrip().startswith("#"):
            k, _, v = l.partition("=")
            vals[k.strip()] = v.strip()
    return vals, lignes


def ecrire_props(p, maj):
    _, lignes = lire_props(p)
    vus = set()
    out = []
    for l in lignes:
        k = l.partition("=")[0].strip() if "=" in l and not l.lstrip().startswith("#") else None
        if k in maj:
            out.append(f"{k}={maj[k]}")
            vus.add(k)
        else:
            out.append(l)
    out += [f"{k}={v}" for k, v in maj.items() if k not in vus]
    with open(p, "w", encoding="utf-8") as f:
        f.write("\n".join(out) + "\n")
    chown(p)


def valider(defs, cle_, v):
    t = defs[0]
    if t == "bool":
        return "true" if v in (True, "true", "1", 1) else "false"
    if t == "entier":
        n = int(v)
        if not defs[1] <= n <= defs[2]:
            raise Erreur(400, f"{cle_} : entre {defs[1]} et {defs[2]}")
        return str(n)
    if t == "choix":
        if v not in defs[1]:
            raise Erreur(400, f"{cle_} : valeur non permise")
        return v
    v = str(v).replace("\n", " ").replace("\r", " ")
    return v[:defs[1]]


GMOD_CFG = "checkpoint.cfg"  # lu par steam/demarrer.sh
UNT_CMDS = "Servers/unturned/Server/Commands.dat"
GMOD_CHAMPS = {"gamemode": ("texte", 40), "defaultmap": ("texte", 64), "wscollectionid": ("texte", 20),
               "maxplayers": ("entier", 1, 128), "tickrate": ("entier", 10, 100)}
UNT_CHAMPS = {"servername": ("texte", 60), "map": ("choix", ["PEI", "Washington", "Russia", "Yukon", "Germany",
              "Greece", "Elver", "Kuwait", "Arid", "Buak", "Carpat", "A6 Polaris"]),
              "maxplayers": ("entier", 1, 48), "perspective": ("choix", ["Both", "First", "Third", "Vehicle"]),
              "difficulty": ("choix", ["Easy", "Normal", "Hard"]), "pvp": ("bool",)}


# FiveM : clé du panel -> (forme dans server.cfg, définition)
FIVEM_CHAMPS = {
    "sv_hostname": ("sv_hostname", ("texte", 80)),
    "sv_projectName": ("sets sv_projectName", ("texte", 50)),
    "sv_projectDesc": ("sets sv_projectDesc", ("texte", 120)),
    "tags": ("sets tags", ("texte", 100)),
    "locale": ("sets locale", ("choix", ["fr-FR", "en-US", "de-DE", "es-ES", "it-IT", "pt-BR", "nl-NL", "pl-PL"])),
    "sv_maxclients": ("sv_maxclients", ("entier", 1, 48)),
    "onesync": ("set onesync", ("choix", ["on", "legacy", "off"])),
    "sv_enforceGameBuild": ("sv_enforceGameBuild", ("choix", ["", "2189", "2372", "2545", "2612", "2699", "2802",
                                                               "2944", "3095", "3258", "3407", "3570"])),
    "sv_scriptHookAllowed": ("sv_scriptHookAllowed", ("bool",)),
    "sv_endpointprivacy": ("sv_endpointprivacy", ("bool",)),
}
FIVEM_LIGNE = re.compile(r'^\s*(?:(set[sr]?)\s+)?(\w+)\s+"?(.*?)"?\s*$')


def lire_fivem(p):
    vals = {}
    if os.path.isfile(p):
        for l in open(p, encoding="utf-8", errors="replace"):
            m = FIVEM_LIGNE.match(l)
            if m and m.group(2) in FIVEM_CHAMPS:
                v = m.group(3)
                if FIVEM_CHAMPS[m.group(2)][1][0] == "bool":
                    v = "true" if v in ("1", "true") else "false"
                vals[m.group(2)] = v
    return vals


def ecrire_fivem(p, maj):
    def ligne(k, v):
        forme, d = FIVEM_CHAMPS[k]
        if d[0] == "bool":
            return f"{forme} {1 if v == 'true' else 0}"
        if v == "":
            return None  # valeur vide : la ligne est retirée (ex. version du jeu non imposée)
        return f'{forme} "{v}"' if d[0] == "texte" else f"{forme} {v}"

    lignes = open(p, encoding="utf-8", errors="replace").read().splitlines() if os.path.isfile(p) else []
    out, vus = [], set()
    for l in lignes:
        m = FIVEM_LIGNE.match(l)
        k = m.group(2) if m else None
        if k in maj:
            if k not in vus:  # la valeur remplace la ligne à sa place ; les doublons sont retirés
                vus.add(k)
                n = ligne(k, maj[k])
                if n:
                    out.append(n)
        else:
            out.append(l)
    out += [n for k, v in maj.items() if k not in vus for n in [ligne(k, v)] if n]
    with open(p, "w", encoding="utf-8") as f:
        f.write("\n".join(out) + "\n")
    chown(p)


def fivem_licence(ctx, d):
    """Nouvelle clé de licence FiveM : enregistrée en base puis serveur recréé (mêmes fichiers, même port)."""
    if ctx.jeu != "fivem":
        raise Erreur(400, "Réservé à FiveM")
    licence = str(d.get("licence") or "").strip()
    if not re.fullmatch(r"cfxk_\w+|\w{20,}", licence):
        raise Erreur(400, "Clé invalide : elle commence par cfxk_ (portal.cfx.re, Server Registration Keys)")
    with psycopg.connect(ctx.app.database_url, autocommit=True) as c, c.cursor() as cur:
        cur.execute("""UPDATE serveurs SET configuration = configuration || jsonb_build_object('licence', %s::text),
                       statut='creation', message=NULL WHERE id=%s""", (licence, ctx.sid))
    ctx.journal("[checkpoint] Nouvelle clé de licence enregistrée : recréation du serveur")
    return dict(ok=True)


def lire_lgsm(p):
    vals = {}
    if os.path.isfile(p):
        with open(p, encoding="utf-8", errors="replace") as f:
            for l in f:
                m = re.match(r'^\s*(\w+)\s*=\s*"?(.*?)"?\s*$', l)
                if m:
                    vals[m.group(1)] = m.group(2)
    return vals


def ecrire_lgsm(p, maj):
    lignes = []
    if os.path.isfile(p):
        with open(p, encoding="utf-8", errors="replace") as f:
            lignes = f.read().splitlines()
    vus = set()
    out = []
    for l in lignes:
        m = re.match(r'^\s*(\w+)\s*=', l)
        if m and m.group(1) in maj:
            out.append(f'{m.group(1)}="{maj[m.group(1)]}"')
            vus.add(m.group(1))
        else:
            out.append(l)
    out += [f'{k}="{v}"' for k, v in maj.items() if k not in vus]
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write("\n".join(out) + "\n")
    chown(p)


def r_lire(ctx, d):
    base = os.path.join(ctx.racine, ctx.sid)
    if ctx.jeu == "minecraft":
        vals, _ = lire_props(os.path.join(base, "server.properties"))
        # les versions récentes ont déplacé certaines clés (pvp, monstres, nether…) vers les règles de jeu :
        # on ne propose que celles que le fichier du serveur contient vraiment
        cles = [k for k in MC_PROPRIETES if k in vals] or list(MC_PROPRIETES)
        return dict(jeu="minecraft", valeurs={k: vals.get(k, "") for k in cles},
                    schema={k: list(MC_PROPRIETES[k]) for k in cles}, version=ctx.conf.get("version") or "LATEST",
                    type=ctx.conf.get("type") or "PAPER")
    if ctx.jeu == "garrys-mod":
        vals = lire_lgsm(os.path.join(base, GMOD_CFG))
        return dict(jeu="garrys-mod", valeurs={k: vals.get(k, "") for k in GMOD_CHAMPS},
                    schema={k: list(v) for k, v in GMOD_CHAMPS.items()})
    if ctx.jeu == "unturned":
        vals = {}
        cmds = os.path.join(base, UNT_CMDS)
        if os.path.isfile(cmds):
            for l in open(cmds, encoding="utf-8", errors="replace"):
                k, _, v = l.strip().partition(" ")
                kl = k.lower()
                if kl in ("map", "maxplayers", "perspective", "name"):
                    vals[{"name": "servername"}.get(kl, kl)] = v
                elif kl in ("pvp", "pve"):
                    vals["pvp"] = "true" if kl == "pvp" else "false"
                elif kl == "mode":
                    vals["difficulty"] = v
        return dict(jeu="unturned", valeurs={k: vals.get(k, "") for k in UNT_CHAMPS},
                    schema={k: list(v) for k, v in UNT_CHAMPS.items()})
    if ctx.jeu == "fivem":
        vals = lire_fivem(os.path.join(base, "server.cfg"))
        return dict(jeu="fivem", valeurs={k: vals.get(k, "") for k in FIVEM_CHAMPS},
                    schema={k: list(d) for k, (_, d) in FIVEM_CHAMPS.items()})
    return dict(jeu=ctx.jeu, valeurs={}, schema={}, fichier="server.cfg")


def r_ecrire(ctx, d):
    base = os.path.join(ctx.racine, ctx.sid)
    vals = d.get("valeurs") or {}
    if ctx.jeu == "minecraft":
        maj = {k: valider(MC_PROPRIETES[k], k, v) for k, v in vals.items() if k in MC_PROPRIETES}
        ecrire_props(os.path.join(base, "server.properties"), maj)
    elif ctx.jeu == "garrys-mod":
        maj = {k: valider(GMOD_CHAMPS[k], k, v) for k, v in vals.items() if k in GMOD_CHAMPS}
        # checkpoint.cfg est lu par le shell au démarrage : lettres, chiffres, _ et - seulement
        for k, v in maj.items():
            if not re.fullmatch(r"[\w-]*", v) or (k == "wscollectionid" and not re.fullmatch(r"\d*", v)):
                raise Erreur(400, f"{k} : caractères non permis")
        ecrire_lgsm(os.path.join(base, GMOD_CFG), maj)
    elif ctx.jeu == "unturned":
        maj = {k: valider(UNT_CHAMPS[k], k, v) for k, v in vals.items() if k in UNT_CHAMPS}
        cmds = os.path.join(base, UNT_CMDS)
        os.makedirs(os.path.dirname(cmds), exist_ok=True)
        lignes = [l.rstrip("\n") for l in open(cmds, encoding="utf-8", errors="replace")] if os.path.isfile(cmds) else []
        cles = {"servername": "Name", "map": "Map", "maxplayers": "MaxPlayers", "perspective": "Perspective"}
        lignes = [l for l in lignes if l.split(" ")[0].lower() not in ("name", "map", "maxplayers", "perspective", "pvp", "pve", "mode")]
        for k, v in maj.items():
            if k in cles:
                lignes.append(f"{cles[k]} {v}")
            elif k == "pvp":
                lignes.append("PvP" if v == "true" else "PvE")
            elif k == "difficulty":
                lignes.append(f"Mode {v}")
        with open(cmds, "w", encoding="utf-8") as f:
            f.write("\n".join(lignes) + "\n")
        chown(cmds)
    elif ctx.jeu == "fivem":
        maj = {}
        for k, v in vals.items():
            if k not in FIVEM_CHAMPS:
                continue
            v = "" if (k == "sv_enforceGameBuild" and v in ("", None)) else valider(FIVEM_CHAMPS[k][1], k, v)
            # server.cfg est interprété comme des commandes : ni guillemet ni point-virgule
            if re.search(r'["\\;]', v):
                raise Erreur(400, f"{k} : caractères non permis (guillemet, point-virgule, barre oblique inverse)")
            maj[k] = v
        ecrire_fivem(os.path.join(base, "server.cfg"), maj)
    else:
        raise Erreur(400, "Ce jeu se règle par ses fichiers")
    ctx.journal("[checkpoint] Réglages enregistrés : redémarrez le serveur pour les appliquer")
    return dict(ok=True, redemarrer=True)


# ------------------------------------------------------------------ Minecraft : joueurs et extensions
def mc_joueurs(ctx, d):
    base = os.path.join(ctx.racine, ctx.sid)

    def lj(n):
        try:
            with open(os.path.join(base, n)) as f:
                return json.load(f)
        except Exception:
            return []
    return dict(whitelist=[x.get("name") for x in lj("whitelist.json")], ops=[x.get("name") for x in lj("ops.json")],
                bannis=[dict(nom=x.get("name"), raison=x.get("reason")) for x in lj("banned-players.json")],
                ips_bannies=[x.get("ip") for x in lj("banned-ips.json")])


def mc_extensions(ctx, d):
    base = os.path.join(ctx.racine, ctx.sid)
    pl = os.path.join(base, "plugins")
    out = []
    if os.path.isdir(pl):
        for n in sorted(os.listdir(pl)):
            if n.endswith((".jar", ".jar.desactive")):
                out.append(dict(fichier=n, actif=n.endswith(".jar"), taille=os.path.getsize(os.path.join(pl, n))))
    return dict(extensions=out)


def mc_recherche(ctx, d):
    q = str(d.get("q") or "").strip()[:80]
    version = ctx.version_mc()
    facettes = [["project_type:plugin"], ["categories:paper", "categories:spigot", "categories:bukkit"]]
    if version:
        facettes.append([f"versions:{version}"])
    url = "https://api.modrinth.com/v2/search?" + urllib.parse.urlencode(
        dict(query=q, limit=20, index="relevance" if q else "downloads", facets=json.dumps(facettes)))
    r = http_json(url)
    return dict(version=version, resultats=[dict(id=h["project_id"], slug=h["slug"], titre=h["title"],
                description=h["description"], telechargements=h["downloads"], icone=h.get("icon_url"),
                auteur=h.get("author")) for h in r.get("hits", [])])


def mc_installer(ctx, d):
    pid = str(d.get("id") or "")
    if not re.fullmatch(r"[A-Za-z0-9]{8}", pid):
        raise Erreur(400, "Extension inconnue")
    version = ctx.version_mc()
    params = {"loaders": json.dumps(["paper", "spigot", "bukkit"])}
    if version:
        params["game_versions"] = json.dumps([version])
    vs = http_json(f"https://api.modrinth.com/v2/project/{pid}/version?" + urllib.parse.urlencode(params))
    if not vs:
        raise Erreur(404, f"Aucune version compatible avec Minecraft {version or ''}")
    fichiers = vs[0]["files"]
    f = next((x for x in fichiers if x.get("primary")), fichiers[0])
    nom = os.path.basename(f["filename"])
    if not nom.endswith(".jar"):
        raise Erreur(400, "Fichier inattendu")
    pl = os.path.join(ctx.racine, ctx.sid, "plugins")
    os.makedirs(pl, exist_ok=True)
    chown(pl)
    telecharger_vers(f["url"], os.path.join(pl, nom))
    ctx.journal(f"[checkpoint] Extension installée : {nom} — redémarrez le serveur pour la charger")
    return dict(ok=True, fichier=nom, version=vs[0]["version_number"])


def mc_basculer(ctx, d):
    n = os.path.basename(str(d.get("fichier") or ""))
    pl = os.path.join(ctx.racine, ctx.sid, "plugins")
    p = os.path.join(pl, n)
    if not os.path.isfile(p):
        raise Erreur(404, "Extension introuvable")
    if d.get("supprimer"):
        os.remove(p)
    elif n.endswith(".jar"):
        os.rename(p, p + ".desactive")
    elif n.endswith(".jar.desactive"):
        os.rename(p, p[: -len(".desactive")])
    return dict(ok=True)


# ------------------------------------------------------------------ Garry's Mod : collection du Workshop
def ws_collection(ctx, d):
    cid = str(d.get("id") or "").strip()
    if not re.fullmatch(r"\d{5,20}", cid):
        raise Erreur(400, "Identifiant de collection invalide")
    data = urllib.parse.urlencode({"collectioncount": 1, "publishedfileids[0]": cid}).encode()
    req = urllib.request.Request("https://api.steampowered.com/ISteamRemoteStorage/GetCollectionDetails/v1/",
                                 data=data, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as r:
        j = json.loads(r.read().decode())
    enfants = j["response"]["collectiondetails"][0].get("children") or []
    return dict(id=cid, elements=len(enfants))


# ------------------------------------------------------------------ tâches planifiées
FREQUENCES = ("horaire", "quotidien", "hebdomadaire")
ACTIONS_TACHE = ("redemarrer", "sauvegarde", "console")


def schema_taches(database_url):
    with psycopg.connect(database_url, autocommit=True) as c, c.cursor() as cur:
        cur.execute("""CREATE TABLE IF NOT EXISTS taches_planifiees (
            id SERIAL PRIMARY KEY, serveur TEXT NOT NULL REFERENCES serveurs(id), nom TEXT NOT NULL,
            action TEXT NOT NULL, argument TEXT, frequence TEXT NOT NULL, minute INTEGER NOT NULL DEFAULT 0,
            heure INTEGER NOT NULL DEFAULT 4, jour INTEGER NOT NULL DEFAULT 1, actif BOOLEAN NOT NULL DEFAULT true,
            derniere TIMESTAMPTZ, resultat TEXT, cree_le TIMESTAMPTZ NOT NULL DEFAULT now())""")


def t_liste(ctx, d):
    with psycopg.connect(ctx.app.database_url) as c, c.cursor() as cur:
        cur.execute("""SELECT id, nom, action, argument, frequence, minute, heure, jour, actif, derniere, resultat
                       FROM taches_planifiees WHERE serveur=%s ORDER BY id""", (ctx.sid,))
        cols = [x.name for x in cur.description]
        out = [dict(zip(cols, r)) for r in cur.fetchall()]
    for t in out:
        t["derniere"] = t["derniere"].isoformat() if t["derniere"] else None
    return dict(taches=out)


def t_creer(ctx, d):
    action, freq = d.get("action"), d.get("frequence")
    if action not in ACTIONS_TACHE or freq not in FREQUENCES:
        raise Erreur(400, "Action ou fréquence invalide")
    arg = str(d.get("argument") or "").strip()[:200] or None
    if action == "console" and (not arg or re.search(r"[\x00-\x1f]", arg)):
        raise Erreur(400, "Commande vide ou invalide")
    minute, heure, jour = int(d.get("minute") or 0), int(d.get("heure") or 0), int(d.get("jour") or 1)
    if not (0 <= minute < 60 and 0 <= heure < 24 and 1 <= jour <= 7):
        raise Erreur(400, "Horaire invalide")
    nom = str(d.get("nom") or "").strip()[:60] or {"redemarrer": "Redémarrage", "sauvegarde": "Sauvegarde", "console": "Commande"}[action]
    with psycopg.connect(ctx.app.database_url, autocommit=True) as c, c.cursor() as cur:
        cur.execute("SELECT count(*) FROM taches_planifiees WHERE serveur=%s", (ctx.sid,))
        if cur.fetchone()[0] >= 10:
            raise Erreur(409, "10 tâches au plus par serveur")
        cur.execute("""INSERT INTO taches_planifiees (serveur, nom, action, argument, frequence, minute, heure, jour)
                       VALUES (%s,%s,%s,%s,%s,%s,%s,%s) RETURNING id""", (ctx.sid, nom, action, arg, freq, minute, heure, jour))
        return dict(ok=True, id=cur.fetchone()[0])


def t_modifier(ctx, d):
    tid = int(d.get("id") or 0)
    with psycopg.connect(ctx.app.database_url, autocommit=True) as c, c.cursor() as cur:
        if d.get("supprimer"):
            cur.execute("DELETE FROM taches_planifiees WHERE id=%s AND serveur=%s", (tid, ctx.sid))
        else:
            cur.execute("UPDATE taches_planifiees SET actif = NOT actif WHERE id=%s AND serveur=%s", (tid, ctx.sid))
        if cur.rowcount == 0:
            raise Erreur(404, "Tâche introuvable")
    return dict(ok=True)


def echeance(t, maintenant):
    """Vrai si la tâche doit partir à cette minute (heure de Paris) et n'est pas déjà partie."""
    from datetime import timedelta
    from zoneinfo import ZoneInfo
    m = maintenant.astimezone(ZoneInfo("Europe/Paris"))
    if t["derniere"] and maintenant - t["derniere"] < timedelta(minutes=50):
        return False
    if m.minute != t["minute"]:
        return False
    if t["frequence"] == "horaire":
        return True
    if m.hour != t["heure"]:
        return False
    return t["frequence"] == "quotidien" or m.isoweekday() == t["jour"]


def planificateur(app):
    from datetime import datetime, timezone
    while True:
        try:
            with psycopg.connect(app.database_url, autocommit=True) as c, c.cursor() as cur:
                cur.execute("""SELECT t.id, t.serveur, t.action, t.argument, t.frequence, t.minute, t.heure, t.jour,
                                      t.derniere, s.jeu, s.configuration, s.statut, t.nom
                               FROM taches_planifiees t JOIN serveurs s ON s.id=t.serveur
                               WHERE t.actif AND s.statut NOT IN ('supprime','suppression')""")
                cols = [x.name for x in cur.description]
                maintenant = datetime.now(timezone.utc)
                for r in cur.fetchall():
                    t = dict(zip(cols, r))
                    if not echeance(t, maintenant):
                        continue
                    res = "lancée"
                    if t["action"] == "sauvegarde":
                        conf = t["configuration"] if isinstance(t["configuration"], dict) else json.loads(t["configuration"] or "{}")
                        try:
                            s_creer(Ctx(app, t["serveur"], t["jeu"], conf), {"nom": f"{t['nom']} (planifiée)"})
                        except Erreur as e:
                            res = str(e)
                    elif t["statut"] != "en_ligne":
                        res = "ignorée : serveur hors ligne"
                    else:
                        action = "redemarrer" if t["action"] == "redemarrer" else "console"
                        cur.execute("INSERT INTO serveur_commandes (serveur, action, argument) VALUES (%s,%s,%s)",
                                    (t["serveur"], action, t["argument"] if action == "console" else None))
                    cur.execute("UPDATE taches_planifiees SET derniere=now(), resultat=%s WHERE id=%s", (res, t["id"]))
                    cur.execute("INSERT INTO serveur_journal(serveur, ligne) VALUES (%s,%s)",
                                (t["serveur"], f"[checkpoint] Tâche planifiée « {t['nom']} » : {res}"))
        except Exception:
            traceback.print_exc()
        time.sleep(20)


# ------------------------------------------------------------------ Minecraft : logiciel et version
LOGICIELS_MC = ("PAPER", "PURPUR", "VANILLA", "FABRIC")
# deux familles de format de monde : Paper/Purpur rangent le Nether et l'End dans des dossiers à part,
# Vanilla/Fabric dans le monde lui-même. Passer d'une famille à l'autre fait planter le serveur au démarrage.
FAMILLES_MC = {"PAPER": "paper", "PURPUR": "paper", "VANILLA": "vanilla", "FABRIC": "vanilla"}


def num_version(v):
    return tuple(int(x) for x in re.findall(r"\d+", v or ""))


def mettre_monde_de_cote(ctx, etiquette):
    """Déplace les dossiers du monde dans anciens-mondes/<etiquette>/ (rien n'est supprimé)."""
    base = os.path.join(ctx.racine, ctx.sid)
    nom = "world"
    try:
        m = re.search(r"^level-name=(.+)$", open(os.path.join(base, "server.properties")).read(), re.M)
        if m and re.fullmatch(r"[\w.\- ]{1,64}", m.group(1).strip()):
            nom = m.group(1).strip()
    except OSError:
        pass
    a_deplacer = [d for d in (nom, nom + "_nether", nom + "_the_end") if os.path.isdir(os.path.join(base, d))]
    if not a_deplacer:
        return None
    dest = os.path.join(base, "anciens-mondes", etiquette)
    os.makedirs(dest, exist_ok=True)
    for d in a_deplacer:
        shutil.move(os.path.join(base, d), os.path.join(dest, d))
    chown_r(os.path.join(base, "anciens-mondes"))
    return "anciens-mondes/" + etiquette


def mc_versions(ctx, d):
    r = http_json("https://launchermeta.mojang.com/mc/game/version_manifest_v2.json")
    stables = [v["id"] for v in r["versions"] if v["type"] == "release"][:40]
    return dict(actuelle=ctx.version_mc(), logiciel=ctx.conf.get("type") or "PAPER", logiciels=list(LOGICIELS_MC),
                versions=stables, derniere=r["latest"]["release"], familles=FAMILLES_MC)


def mc_changer(ctx, d):
    logiciel = str(d.get("logiciel") or "PAPER").upper()
    version = str(d.get("version") or "LATEST")
    if logiciel not in LOGICIELS_MC or not re.fullmatch(r"LATEST|[\w.\-]{1,20}", version):
        raise Erreur(400, "Logiciel ou version invalide")
    ancien, v_act = (ctx.conf.get("type") or "PAPER").upper(), ctx.version_mc()
    v_cible = version
    if version == "LATEST":
        try:
            v_cible = http_json("https://launchermeta.mojang.com/mc/game/version_manifest_v2.json")["latest"]["release"]
        except Exception:
            v_cible = None
    raisons = []
    if FAMILLES_MC[ancien] != FAMILLES_MC[logiciel]:
        raisons.append(f"{ancien} et {logiciel} n'enregistrent pas le monde de la même façon")
    if v_act and v_cible and num_version(v_cible) < num_version(v_act):
        raisons.append(f"un monde ouvert en {v_act} ne peut pas revenir en {v_cible}")
    archive = None
    if raisons:
        # serveur arrêté d'abord pour que le monde ne soit plus écrit pendant le déplacement
        ctx.docker(["stop", "-t", "30", ctx.conteneur], timeout=60)
        archive = mettre_monde_de_cote(ctx, f"{ancien.lower()}-{v_act or 'inconnue'}-{time.strftime('%Y%m%d-%H%M')}")
        if archive:
            ctx.journal(f"[checkpoint] Nouveau monde : {' ; '.join(raisons)}. L'ancien monde est gardé dans {archive} (onglet Fichiers).")
    with psycopg.connect(ctx.app.database_url, autocommit=True) as c, c.cursor() as cur:
        # le provisionneur recrée le conteneur (même port, mêmes données) avec le nouveau logiciel
        cur.execute("""UPDATE serveurs SET configuration = configuration || %s::jsonb, statut='creation',
                       message='Changement de version : recréation du conteneur', maj_le=now()
                       WHERE id=%s AND statut NOT IN ('supprime','suppression')""",
                    (json.dumps({"type": logiciel, "version": version}), ctx.sid))
    ctx.journal(f"[checkpoint] Passage à {logiciel} {version} demandé : le serveur va redémarrer")
    return dict(ok=True, archive=archive)


def ws_lire(ctx, d):
    """Garry's Mod / Unturned : détail d'un objet du Workshop (titre, taille) pour l'afficher au client."""
    ids = [str(x) for x in (d.get("ids") or []) if re.fullmatch(r"\d{5,20}", str(x))][:50]
    if not ids:
        return dict(objets=[])
    data = {"itemcount": len(ids)}
    for i, x in enumerate(ids):
        data[f"publishedfileids[{i}]"] = x
    req = urllib.request.Request("https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/",
                                 data=urllib.parse.urlencode(data).encode(), headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as r:
        j = json.loads(r.read().decode())
    return dict(objets=[dict(id=o.get("publishedfileid"), titre=o.get("title"), taille=int(o.get("file_size") or 0))
                        for o in j["response"].get("publishedfiledetails", [])])


# ------------------------------------------------------------------ serveur HTTP
ROUTES = {
    "fichiers/liste": f_liste, "fichiers/lire": f_lire, "fichiers/ecrire": f_ecrire, "fichiers/dossier": f_dossier,
    "fichiers/renommer": f_renommer, "fichiers/supprimer": f_supprimer, "fichiers/televerser": f_televerser,
    "fichiers/archiver": f_archiver, "fichiers/extraire": f_extraire,
    "sauvegardes/liste": s_liste, "sauvegardes/creer": s_creer, "sauvegardes/restaurer": s_restaurer,
    "sauvegardes/supprimer": s_supprimer,
    "reglages/lire": r_lire, "reglages/ecrire": r_ecrire,
    "minecraft/joueurs": mc_joueurs, "minecraft/extensions": mc_extensions, "minecraft/recherche": mc_recherche,
    "minecraft/installer": mc_installer, "minecraft/basculer": mc_basculer,
    "workshop/collection": ws_collection, "workshop/objets": ws_lire,
    "taches/liste": t_liste, "taches/creer": t_creer, "taches/modifier": t_modifier,
    "fivem/licence": fivem_licence,
    "minecraft/versions": mc_versions, "minecraft/changer": mc_changer,
}


class Ctx:
    """Contexte d'une requête : serveur visé et accès au moteur Docker."""
    etat_sauv = {}

    def __init__(self, app, sid, jeu, conf):
        self.app, self.sid, self.jeu, self.conf = app, sid, jeu, conf or {}
        self.racine, self.conteneur = app.racine, f"cp-{sid}"

    def docker(self, args, timeout=60):
        return self.app.sh(["docker", *args], timeout=timeout)

    def en_marche(self):
        code, out = self.docker(["inspect", "-f", "{{.State.Running}}", self.conteneur])
        return code == 0 and out.strip() == "true"

    def journal(self, ligne):
        try:
            with psycopg.connect(self.app.database_url, autocommit=True) as c, c.cursor() as cur:
                cur.execute("INSERT INTO serveur_journal(serveur, ligne) VALUES (%s, %s)", (self.sid, ligne[:2000]))
        except Exception:
            traceback.print_exc()

    def version_mc(self):
        v = self.conf.get("version")
        if v and v != "LATEST":
            return v
        # version réelle : fichier .paper.env écrit par l'image itzg, sinon nom du jar paper-<version>-<build>.jar
        base = os.path.join(self.racine, self.sid)
        try:
            for f in os.listdir(base):
                if f.startswith(".") and f.endswith(".env"):
                    m = re.search(r'^VERSION="?([\w.\-]+)"?', open(os.path.join(base, f)).read(), re.M)
                    if m:
                        return m.group(1)
            for f in os.listdir(base):
                m = re.match(r"paper-([\d.]+)-\d+\.jar$", f)
                if m:
                    return m.group(1)
        except OSError:
            pass
        return None


class App:
    def __init__(self, database_url, racine, sh):
        self.database_url, self.racine, self.sh = database_url, racine, sh
        self.cle = cle(database_url)

    def serveur(self, sid):
        with psycopg.connect(self.database_url, autocommit=True) as c, c.cursor() as cur:
            cur.execute("SELECT jeu, configuration, statut FROM serveurs WHERE id=%s", (sid,))
            return cur.fetchone()


def demarrer(database_url, racine, sh, port=9106):
    app = App(database_url, racine, sh)
    schema_taches(database_url)
    threading.Thread(target=planificateur, args=(app,), daemon=True).start()

    class H(BaseHTTPRequestHandler):
        def _repondre(self, code, obj=None, corps=None, type_="application/json"):
            b = corps if corps is not None else json.dumps(obj, ensure_ascii=False).encode()
            self.send_response(code)
            self.send_header("Content-Type", type_)
            self.send_header("Content-Length", str(len(b)))
            self.end_headers()
            self.wfile.write(b)

        def _ctx(self):
            if not secrets.compare_digest(self.headers.get("X-Cle", ""), app.cle):
                raise Erreur(401, "Clé interne invalide")
            parts = urllib.parse.urlparse(self.path).path.strip("/").split("/")
            if len(parts) < 4 or parts[0] != "api" or not ID_OK.match(parts[1]):
                raise Erreur(404, "Route inconnue")
            sid, op = parts[1], "/".join(parts[2:4])
            row = app.serveur(sid)
            if not row or row[2] in ("supprime", "suppression"):
                raise Erreur(404, "Serveur introuvable")
            conf = row[1] if isinstance(row[1], dict) else json.loads(row[1] or "{}")
            return Ctx(app, sid, row[0], conf), op

        def do_POST(self):
            try:
                ctx, op = self._ctx()
                if op not in ROUTES:
                    raise Erreur(404, "Route inconnue")
                n = int(self.headers.get("Content-Length") or 0)
                if n > ENVOI_MAX * 1.4:
                    raise Erreur(413, "Requête trop volumineuse")
                d = json.loads(self.rfile.read(n) or b"{}")
                self._repondre(200, ROUTES[op](ctx, d))
            except Erreur as e:
                self._repondre(e.code, {"erreur": str(e)})
            except Exception as e:
                traceback.print_exc()
                self._repondre(500, {"erreur": f"Erreur interne : {str(e)[:200]}"})

        def do_GET(self):
            # téléchargement d'un fichier ou d'une sauvegarde
            try:
                ctx, op = self._ctx()
                q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
                if op == "fichiers/telecharger":
                    _, p = chemin(ctx.racine, ctx.sid, (q.get("chemin") or ["/"])[0])
                elif op == "sauvegardes/telecharger":
                    ident = (q.get("id") or [""])[0]
                    if not re.fullmatch(r"\d{8}-\d{6}", ident):
                        raise Erreur(400, "Sauvegarde inconnue")
                    p = os.path.join(dossier_sauv(ctx), ident + ".tar.gz")
                else:
                    raise Erreur(404, "Route inconnue")
                if not os.path.isfile(p):
                    raise Erreur(404, "Fichier introuvable")
                self.send_response(200)
                self.send_header("Content-Type", "application/octet-stream")
                self.send_header("Content-Length", str(os.path.getsize(p)))
                self.send_header("Content-Disposition", "attachment; filename*=UTF-8''" + urllib.parse.quote(os.path.basename(p)))
                self.end_headers()
                with open(p, "rb") as f:
                    shutil.copyfileobj(f, self.wfile, 65536)
            except Erreur as e:
                self._repondre(e.code, {"erreur": str(e)})
            except Exception as e:
                traceback.print_exc()
                self._repondre(500, {"erreur": f"Erreur interne : {str(e)[:200]}"})

        def log_message(self, *a):
            pass

    srv = ThreadingHTTPServer(("0.0.0.0", port), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv
