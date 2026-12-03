import json

DS = {"type": "prometheus"}
pid = [0]


def p(type_, titre, x, y, w, h, cibles, **kw):
    pid[0] += 1
    d = {"id": pid[0], "type": type_, "title": titre, "datasource": DS,
         "gridPos": {"x": x, "y": y, "w": w, "h": h},
         "targets": [dict({"refId": chr(65 + i), "datasource": DS}, **t) for i, t in enumerate(cibles)]}
    d.update(kw)
    return d


def stat(titre, x, y, w, expr, unite="none", seuils=None, mapping=None, deci=None, couleur="value"):
    fc = {"unit": unite, "color": {"mode": "thresholds"},
          "thresholds": {"mode": "absolute", "steps": seuils or [{"color": "green", "value": None}]}}
    if deci is not None:
        fc["decimals"] = deci
    if mapping:
        fc["mappings"] = mapping
    return p("stat", titre, x, y, w, 4, [{"expr": expr, "instant": True}],
             fieldConfig={"defaults": fc, "overrides": []},
             options={"reduceOptions": {"calcs": ["lastNotNull"]}, "colorMode": couleur, "graphMode": "area",
                      "textMode": "value"})


def courbe(titre, x, y, w, h, cibles, unite="none", empile=False, mini=0, maxi=None):
    fc = {"unit": unite, "min": mini, "custom": {"fillOpacity": 15, "lineWidth": 2,
                                                 "stacking": {"mode": "normal" if empile else "none"}}}
    if maxi is not None:
        fc["max"] = maxi
    return p("timeseries", titre, x, y, w, h, cibles, fieldConfig={"defaults": fc, "overrides": []},
             options={"legend": {"displayMode": "list", "placement": "bottom"}, "tooltip": {"mode": "multi"}})


def ligne(titre, y, repeat=None):
    pid[0] += 1
    d = {"id": pid[0], "type": "row", "title": titre, "collapsed": False, "gridPos": {"x": 0, "y": y, "w": 24, "h": 1},
         "panels": []}
    if repeat:
        d["repeat"] = repeat
    return d


EN_LIGNE = [{"type": "value", "options": {"0": {"text": "HORS LIGNE", "color": "red"},
                                          "1": {"text": "EN LIGNE", "color": "green"}}}]
VERT_ROUGE = [{"color": "red", "value": None}, {"color": "green", "value": 1}]
panneaux = []
y = 0

# ------------------------------------------------------------------ entreprise
panneaux.append(ligne("Entreprise Checkpoint", y)); y += 1
panneaux += [
    stat("Site checkpoint.ad.jcorp", 0, y, 4, 'probe_success{job="checkpoint-site"}', seuils=VERT_ROUGE, mapping=EN_LIGNE,
         couleur="background"),
    stat("Revenu mensuel récurrent", 4, y, 4, "checkpoint_revenu_mensuel_euros", "currencyEUR", deci=2),
    stat("Commandes payées", 8, y, 4, "checkpoint_commandes_payees_total"),
    stat("Commandes sur 24 h", 12, y, 4, "checkpoint_commandes_payees_24h"),
    stat("Clients", 16, y, 4, "checkpoint_clients"),
    stat("Tickets ouverts", 20, y, 4, 'sum(checkpoint_tickets{statut!="Résolu"}) or vector(0)',
         seuils=[{"color": "green", "value": None}, {"color": "orange", "value": 1}, {"color": "red", "value": 5}]),
]
y += 4
panneaux += [
    stat("Serveurs en ligne", 0, y, 4, "sum(checkpoint_serveur_en_ligne) or vector(0)"),
    stat("Serveurs hébergés", 4, y, 4, "sum(checkpoint_serveurs) or vector(0)"),
    stat("Serveurs en erreur", 8, y, 4, 'sum(checkpoint_serveurs{statut="erreur"}) or vector(0)',
         seuils=[{"color": "green", "value": None}, {"color": "red", "value": 1}]),
    stat("Joueurs connectés", 12, y, 4, "sum(checkpoint_serveur_joueurs) or vector(0)"),
    stat("Temps de réponse du site", 16, y, 4, 'probe_duration_seconds{job="checkpoint-site"}', "s", deci=3,
         seuils=[{"color": "green", "value": None}, {"color": "orange", "value": 1}, {"color": "red", "value": 3}]),
    stat("Exporteur / base", 20, y, 4, "checkpoint_exporteur_ok", seuils=VERT_ROUGE,
         mapping=[{"type": "value", "options": {"0": {"text": "BASE KO", "color": "red"},
                                                "1": {"text": "OK", "color": "green"}}}], couleur="background"),
]
y += 4
panneaux += [
    courbe("Revenu mensuel récurrent", 0, y, 8, 8,
           [{"expr": "checkpoint_revenu_mensuel_euros", "legendFormat": "Revenu TTC / mois"}], "currencyEUR"),
    p("piechart", "Ventes par produit", 8, y, 8, 8,
      [{"expr": "checkpoint_ventes_produit", "legendFormat": "{{produit}}", "instant": True}],
      options={"legend": {"displayMode": "table", "placement": "right", "values": ["value"]},
               "reduceOptions": {"calcs": ["lastNotNull"]}, "pieType": "donut"}),
    courbe("Serveurs par jeu", 16, y, 8, 8,
           [{"expr": "sum by (jeu) (checkpoint_serveurs)", "legendFormat": "{{jeu}}"}], empile=True),
]
y += 8
N = 'instance="JCORP-APP01"'
panneaux += [
    courbe("JCORP-APP01 — CPU", 0, y, 8, 7, [{"expr": f'100 - avg(rate(node_cpu_seconds_total{{mode="idle",{N}}}[2m])) * 100',
                                             "legendFormat": "CPU %"}], "percent", maxi=100),
    courbe("JCORP-APP01 — Mémoire", 8, y, 8, 7, [
        {"expr": f"(node_memory_MemTotal_bytes{{{N}}} - node_memory_MemAvailable_bytes{{{N}}})", "legendFormat": "Utilisée"},
        {"expr": f"node_memory_MemTotal_bytes{{{N}}}", "legendFormat": "Totale"}], "bytes"),
    courbe("JCORP-APP01 — Disque /", 16, y, 8, 7, [
        {"expr": f'100 - node_filesystem_avail_bytes{{mountpoint="/",{N}}} / node_filesystem_size_bytes{{mountpoint="/",{N}}} * 100',
         "legendFormat": "Occupé %"}], "percent", maxi=100),
]
y += 7

# ------------------------------------------------------------------ serveurs
panneaux.append(ligne("Serveurs de jeu des clients (ajoutés automatiquement)", y)); y += 1
tab = p("table", "Tous les serveurs", 0, y, 24, 7, [
    {"expr": "checkpoint_serveur_info", "format": "table", "instant": True},
    {"expr": "sum by (serveur) (checkpoint_serveur_cpu_pct)", "format": "table", "instant": True},
    {"expr": "sum by (serveur) (checkpoint_serveur_ram_mo)", "format": "table", "instant": True},
    {"expr": "sum by (serveur) (checkpoint_serveur_joueurs)", "format": "table", "instant": True},
    {"expr": "sum by (serveur) (checkpoint_serveur_joueurs_max)", "format": "table", "instant": True},
])
tab["transformations"] = [
    {"id": "joinByField", "options": {"byField": "serveur", "mode": "outer"}},
    {"id": "organize", "options": {
        "excludeByName": {"Time": True, "Time 1": True, "Time 2": True, "Time 3": True, "Time 4": True, "Time 5": True, "__name__": True, "instance": True, "job": True, "Value #A": True},
        "indexByName": {"serveur": 0, "nom": 1, "jeu": 2, "statut": 3, "adresse": 4, "client": 5, "commande": 6,
                        "Value #B": 7, "Value #C": 8, "Value #D": 9, "Value #E": 10, "port": 11},
        "renameByName": {"serveur": "Serveur", "nom": "Nom", "jeu": "Jeu", "statut": "Statut", "adresse": "Adresse",
                         "client": "Client", "commande": "Commande", "Value #B": "CPU %", "Value #C": "RAM (Mo)",
                         "Value #D": "Joueurs", "Value #E": "Places", "port": "Port"}}}]
tab["fieldConfig"] = {"defaults": {"custom": {"align": "auto"}}, "overrides": [
    {"matcher": {"id": "byName", "options": "Statut"}, "properties": [
        {"id": "custom.cellOptions", "value": {"type": "color-background"}},
        {"id": "mappings", "value": [{"type": "value", "options": {
            "en_ligne": {"text": "En ligne", "color": "green"}, "erreur": {"text": "Erreur", "color": "red"},
            "arrete": {"text": "Arrêté", "color": "orange"}, "installation": {"text": "Installation", "color": "blue"},
            "demarrage": {"text": "Démarrage", "color": "blue"}, "creation": {"text": "Création", "color": "blue"}}}]}]},
    {"matcher": {"id": "byName", "options": "Port"}, "properties": [{"id": "custom.hidden", "value": True}]}]}
panneaux.append(tab)
y += 7

# une ligne répétée par serveur : un nouveau serveur commandé ajoute sa propre ligne
panneaux.append(ligne("$serveur", y, repeat="serveur")); y += 1
F = 'serveur="$serveur"'
panneaux += [
    stat("État", 0, y, 4, f"checkpoint_serveur_en_ligne{{{F}}}", seuils=VERT_ROUGE, mapping=EN_LIGNE, couleur="background"),
    courbe("CPU", 4, y, 7, 6, [{"expr": f"checkpoint_serveur_cpu_pct{{{F}}}", "legendFormat": "{{nom}}"}], "percent"),
    courbe("Mémoire", 11, y, 7, 6, [
        {"expr": f"checkpoint_serveur_ram_mo{{{F}}}", "legendFormat": "Utilisée"},
        {"expr": f"checkpoint_serveur_ram_limite_mo{{{F}}}", "legendFormat": "Limite"}], "decmbytes"),
    courbe("Joueurs", 18, y, 6, 6, [
        {"expr": f"checkpoint_serveur_joueurs{{{F}}}", "legendFormat": "Connectés"},
        {"expr": f"checkpoint_serveur_joueurs_max{{{F}}}", "legendFormat": "Places"}]),
]
panneaux[-4]["gridPos"]["h"] = 6

tableau = {
    "uid": "checkpoint", "title": "Checkpoint — entreprise et serveurs de jeu", "tags": ["checkpoint", "ap2"],
    "timezone": "browser", "refresh": "10s", "schemaVersion": 39, "editable": True,
    "time": {"from": "now-1h", "to": "now"},
    "templating": {"list": [{
        "name": "serveur", "label": "Serveur", "type": "query", "datasource": DS,
        "query": {"query": "label_values(checkpoint_serveur_info, serveur)", "refId": "V"},
        "definition": "label_values(checkpoint_serveur_info, serveur)",
        "refresh": 2, "includeAll": True, "multi": True, "current": {"text": "All", "value": "$__all"}, "sort": 1}]},
    "panels": panneaux,
}
print(json.dumps(tableau, ensure_ascii=False, indent=1))
