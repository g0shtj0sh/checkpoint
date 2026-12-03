"""Exporteur Prometheus de Checkpoint (port 9105, chemin /metrics).

Chaque lecture interroge la base : l'activité de l'entreprise (commandes, chiffre
d'affaires, clients, tickets, catalogue) et un jeu de séries par serveur de jeu.
Un serveur commandé par un client apparaît donc tout seul dans Prometheus et
Grafana dès sa création, et disparaît des séries quand il est supprimé.
"""
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import psycopg

STATUTS = ("creation", "installation", "en_ligne", "demarrage", "arret", "arrete", "erreur", "suppression")


def _echap(v):
    return str(v).replace("\\", "\\\\").replace('"', '\\"').replace("\n", " ")


class Sortie:
    def __init__(self):
        self.lignes, self.vus = [], set()

    def m(self, _metrique, _valeur, _aide, _type="gauge", **lbl):
        nom, valeur = _metrique, _valeur
        if nom not in self.vus:
            self.vus.add(nom)
            self.lignes += [f"# HELP {nom} {_aide}", f"# TYPE {nom} {_type}"]
        if valeur is None:
            return
        l = ",".join(f'{k}="{_echap(v)}"' for k, v in lbl.items())
        self.lignes.append(f"{nom}{{{l}}} {float(valeur)}" if l else f"{nom} {float(valeur)}")

    def texte(self):
        return "\n".join(self.lignes) + "\n"


def collecter(database_url, ram_max):
    s = Sortie()
    with psycopg.connect(database_url, connect_timeout=5) as c, c.cursor() as cur:
        # ---- entreprise
        cur.execute("SELECT statut, count(*) FROM demandes GROUP BY statut")
        for st, n in cur.fetchall():
            s.m("checkpoint_commandes", n, "Commandes par statut", statut=st)
        # revenu mensuel : abonnements en cours seulement (un serveur supprimé met fin à l'abonnement)
        cur.execute("""SELECT coalesce(sum(d.total_mensuel),0)/100.0 FROM demandes d
                       WHERE d.statut='payee' AND (
                         EXISTS (SELECT 1 FROM serveurs s WHERE s.commande=d.reference AND s.statut<>'supprime')
                         -- offres sans serveur de jeu (VPS, bot) ; un jeu sans serveur (jeu retiré) ne compte pas
                         OR (d.produit NOT LIKE 'jeu-%' AND NOT EXISTS (SELECT 1 FROM serveurs s WHERE s.commande=d.reference)))""")
        s.m("checkpoint_revenu_mensuel_euros", cur.fetchone()[0], "Revenu mensuel récurrent TTC des abonnements en cours")
        cur.execute("""SELECT 0, count(*),
                              count(*) FILTER (WHERE paye_le > now() - interval '24 hours'),
                              count(*) FILTER (WHERE paye_le > now() - interval '30 days'),
                              count(DISTINCT lower(email))
                       FROM demandes WHERE statut='payee'""")
        ca, payees, j1, j30, clients = cur.fetchone()
        s.m("checkpoint_commandes_payees_total", payees, "Commandes payées depuis l'ouverture", "counter")
        s.m("checkpoint_commandes_payees_24h", j1, "Commandes payées sur 24 h")
        s.m("checkpoint_commandes_payees_30j", j30, "Commandes payées sur 30 jours")
        s.m("checkpoint_clients", clients, "Clients distincts ayant payé (par e-mail)")
        cur.execute("SELECT coalesce(produit,'?'), count(*), coalesce(sum(total_mensuel),0)/100.0 FROM demandes "
                    "WHERE statut='payee' GROUP BY 1")
        for p, n, e in cur.fetchall():
            s.m("checkpoint_ventes_produit", n, "Commandes payées par produit", produit=p)
            s.m("checkpoint_revenu_produit_euros", e, "Revenu mensuel par produit", produit=p)
        cur.execute("SELECT statut, count(*) FROM tickets GROUP BY statut")
        for st, n in cur.fetchall():
            s.m("checkpoint_tickets", n, "Tickets de support par statut", statut=st)
        cur.execute("SELECT categorie, bientot, count(*) FROM produits GROUP BY 1, 2")
        for cat, bientot, n in cur.fetchall():
            s.m("checkpoint_produits", n, "Produits du catalogue", categorie=cat,
                disponibilite="bientot" if bientot else "en_vente")

        # ---- serveurs de jeu
        cur.execute("SELECT jeu, statut, count(*) FROM serveurs WHERE statut <> 'supprime' GROUP BY 1, 2")
        for jeu, st, n in cur.fetchall():
            s.m("checkpoint_serveurs", n, "Serveurs de jeu par jeu et statut", jeu=jeu, statut=st)
        cur.execute("""SELECT id, nom, jeu, client, coalesce(commande,''), port, statut, cpu_pct,
                              ram_utilisee_mo, ram_mo, joueurs, joueurs_max, extract(epoch FROM cree_le)
                       FROM serveurs WHERE statut <> 'supprime' ORDER BY cree_le""")
        for (sid, nom, jeu, client, cmd, port, st, cpu, ram, ram_mo, j, jmax, cree) in cur.fetchall():
            lbl = dict(serveur=sid, nom=nom, jeu=jeu, client=client)
            s.m("checkpoint_serveur_info", 1, "Fiche d'un serveur (valeur 1)", **lbl, commande=cmd,
                port=port or "", statut=st, adresse=f"10.2.101.154:{port}" if port else "")
            s.m("checkpoint_serveur_en_ligne", 1 if st == "en_ligne" else 0, "1 si le serveur est en ligne", **lbl)
            for x in STATUTS:
                s.m("checkpoint_serveur_statut", 1 if st == x else 0, "Statut courant (1 sur le statut actif)",
                    **lbl, statut=x)
            s.m("checkpoint_serveur_cpu_pct", cpu or 0, "Utilisation CPU du conteneur (%)", **lbl)
            s.m("checkpoint_serveur_ram_mo", ram or 0, "Mémoire utilisée par le conteneur (Mo)", **lbl)
            s.m("checkpoint_serveur_ram_limite_mo", min(ram_mo, ram_max), "Limite mémoire du conteneur (Mo)", **lbl)
            s.m("checkpoint_serveur_joueurs", j or 0, "Joueurs connectés", **lbl)
            s.m("checkpoint_serveur_joueurs_max", jmax, "Places de l'offre", **lbl)
            s.m("checkpoint_serveur_cree_timestamp", cree, "Date de création (epoch)", **lbl)
    s.m("checkpoint_exporteur_ok", 1, "1 si la base a répondu à cette lecture")
    return s.texte()


def demarrer(database_url, ram_max, port=9105):
    class H(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path.split("?")[0] != "/metrics":
                self.send_response(404)
                self.end_headers()
                return
            try:
                corps, code = collecter(database_url, ram_max), 200
            except Exception as e:  # base injoignable : Prometheus le voit
                corps, code = f"# erreur {_echap(e)}\ncheckpoint_exporteur_ok 0\n", 200
            b = corps.encode()
            self.send_response(code)
            self.send_header("Content-Type", "text/plain; version=0.0.4; charset=utf-8")
            self.send_header("Content-Length", str(len(b)))
            self.end_headers()
            self.wfile.write(b)

        def log_message(self, *a):
            pass

    srv = ThreadingHTTPServer(("0.0.0.0", port), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv
