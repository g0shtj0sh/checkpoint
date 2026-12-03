# Image Checkpoint pour les jeux Steam (Garry's Mod, Unturned), sur le modèle des eggs Pelican :
# SteamCMD installe ou met à jour le jeu dans /data à chaque démarrage, puis le serveur est lancé
# au premier plan pour que la console passe par l'entrée standard du conteneur.
FROM steamcmd/steamcmd:latest
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates libicu-dev lib32gcc-s1 \
    && rm -rf /var/lib/apt/lists/*
COPY demarrer.sh /demarrer.sh
RUN chmod +x /demarrer.sh
WORKDIR /data
ENTRYPOINT ["/demarrer.sh"]
