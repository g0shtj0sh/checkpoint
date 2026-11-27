# Logo Checkpoint : guide d'usage

## L'idée

Un drapeau à damier réduit à deux carrés en diagonale. Dans un jeu, le checkpoint est le point de passage où la progression est sauvegardée : c'est la promesse d'un hébergeur, votre serveur reste là quand vous revenez.

## Les fichiers

| Fichier | Usage |
| --- | --- |
| `logo/checkpoint-horizontal.svg` | Version principale, fond clair |
| `logo/checkpoint-horizontal-sombre.svg` | Version principale, fond sombre (le site) |
| `logo/checkpoint-empile.svg` | Format carré ou vertical (affiche, réseau social) |
| `logo/checkpoint-symbole.svg` | Symbole seul, à partir de 48 px |
| `logo/checkpoint-symbole-petit.svg` | Symbole épaissi, de 16 à 48 px (favicon, onglet) |
| `logo/checkpoint-*-noir.svg`, `exports/*-white*` | Une couleur : impression, gravure, tampon |
| `web/` | favicon.ico, favicon.svg, icônes d'application, `site.webmanifest` |

Les fichiers sont générés par `source/build.py` à partir d'une seule géométrie : on corrige le script, jamais les SVG à la main.

## Couleurs

| Nom | HEX | Rôle |
| --- | --- | --- |
| Noyer | `#17120c` | Hampe et texte sur fond clair ; fond du site |
| Beige | `#c9a582` | Drapeau sur fond sombre |
| Beige foncé | `#9c7654` | Drapeau sur fond clair (contraste suffisant) |
| Crème | `#ece6dc` | Hampe et texte sur fond sombre |

## Typographie

Le mot est dessiné d'après Geist SemiBold (licence SIL OFL, usage en logo autorisé), approche réduite de 1,5 %. Il est vectorisé : aucune police n'est nécessaire pour l'afficher. Le site utilise Geist pour ses textes.

## Règles

- **Zone de protection** : autour du logo, laisser au moins la largeur d'un carré du drapeau.
- **Tailles minimales** : version horizontale 96 px de large à l'écran ; symbole 16 px avec la version épaissie.
- **Fonds** : noyer, crème ou blanc. Sur une photo, poser le logo sur une zone calme ou dans un cartouche noyer.
- **À ne pas faire** : changer les couleurs ou l'ordre des carrés, étirer, ajouter une ombre ou un dégradé, retaper le mot dans une autre police, tourner le drapeau.

## Limites

Checkpoint est une marque fictive d'un projet de BTS SIO. Avant tout usage réel, une recherche d'antériorité (INPI, EUIPO) serait nécessaire : je ne peux pas garantir qu'aucune marque proche n'existe.
