#!/bin/bash
# Démarrage d'un serveur Steam Checkpoint (Garry's Mod, Unturned).
# Réglages du panel : /data/checkpoint.cfg (cle="valeur"), déjà filtrés par l'API (lettres, chiffres, _ et -).
set -e
cd /data
gamemode=sandbox; defaultmap=gm_construct; wscollectionid=""; maxplayers="${JOUEURS:-16}"; tickrate=66
[ -f checkpoint.cfg ] && . ./checkpoint.cfg
: "${gamemode:=sandbox}" "${defaultmap:=gm_construct}" "${maxplayers:=${JOUEURS:-16}}" "${tickrate:=66}"

case "$JEU" in
  garrys-mod) APPID=4020; BRANCHE="-beta x86-64" ;;
  unturned)   APPID=1110390; BRANCHE="" ;;
  *) echo "[checkpoint] JEU inconnu : $JEU"; exit 1 ;;
esac

echo "[checkpoint] Installation / mise à jour du jeu (application Steam $APPID)…"
steamcmd +force_install_dir /data +login anonymous +app_update $APPID $BRANCHE +quit || \
  steamcmd +force_install_dir /data +login anonymous +app_update $APPID $BRANCHE validate +quit
echo "[checkpoint] Jeu à jour, démarrage du serveur."

if [ "$JEU" = garrys-mod ]; then
  WS=""; [ -n "$wscollectionid" ] && WS="+host_workshop_collection $wscollectionid"
  # srcds_run découpe les arguments aux espaces : le nom du serveur passe par server.cfg
  CFG=garrysmod/cfg/server.cfg; touch "$CFG"
  grep -q '^hostname' "$CFG" || echo "hostname \"${NOM:-Checkpoint}\"" >> "$CFG"
  # console du panel : RCON avec un mot de passe aléatoire propre au serveur
  [ -s .rcon ] || head -c 24 /dev/urandom | od -An -tx1 | tr -dc '0-9a-f' > .rcon
  sed -i '/^rcon_password/d' "$CFG"; echo "rcon_password \"$(cat .rcon)\"" >> "$CFG"
  exec ./srcds_run_x64 -game garrysmod -console -norestart -port 27015 -tickrate "$tickrate" \
    +maxplayers "$maxplayers" +gamemode "$gamemode" +map "$defaultmap" $WS
fi

# Unturned : le client Steam doit être là où le jeu le cherche
mkdir -p "$HOME/.steam/sdk64" && cp -f linux64/steamclient.so "$HOME/.steam/sdk64/"
CMDS=Servers/unturned/Server/Commands.dat
mkdir -p "$(dirname "$CMDS")"
[ -f "$CMDS" ] || printf 'Name %s\nMaxPlayers %s\nMap PEI\nPerspective Both\nMode Normal\nPvP\n' "${NOM:-Checkpoint}" "${JOUEURS:-16}" > "$CMDS"
sed -i '/^Port /d' "$CMDS"; echo "Port 27015" >> "$CMDS"
export LD_LIBRARY_PATH="/data/lib:$LD_LIBRARY_PATH"
# Console du panel : le provisionneur ajoute les commandes à /data/.console, lu en continu par tail -F.
# Unturned ne lit sa console que dans un vrai terminal (-ThreadedConsole + screen/tmux sur le wiki officiel) :
# « script » lui en donne un virtuel et y recopie ce que tail lui envoie (docker attach livrait mal les commandes).
: > .console
exec script -qfec "./Unturned_Headless.x86_64 -batchmode -nographics -ThreadedConsole -bind 0.0.0.0 +InternetServer/unturned" /dev/null \
  < <(tail -n0 -F .console 2>/dev/null)
