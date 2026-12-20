# Maquette Priscille Schirr-Bonnans (démo Bonsite)

- Fichier livrable : `maquette-priscille.html` (autonome, ~775 Ko). Régénérer : `cd build && node build.mjs`.
- Test local : `cd build && node serve.mjs` puis http://127.0.0.1:5173/ (`?rm=1` simule le mouvement réduit).
- `og-image.jpg` : image de partage 1200x630 (à héberger puis référencer par une URL absolue dans la balise og:image au moment de la mise en ligne).
- Photos : Pexels, libres de droits, auteurs cités dans le pied de page. À remplacer par les vraies réalisations du cabinet.
- Avant toute mise en ligne : validation des textes par la cliente (méthode, légendes), `noindex` à lever seulement si elle signe, déploiement Netlify uniquement sur accord explicite.
- Non mesuré : fps réels (le panneau du navigateur plafonne à ~30), test sur vrai téléphone, Lighthouse.

## Mise à jour finition
- Hero : les pastilles flottantes sont maintenant de vraies photos de pièces (séjour, salle de bain, chambre) plus des détails de matière.
- Nouvelle section « Regards » : galerie éditoriale asymétrique (4 photos, dévoilement par masque, parallaxe interne, décalage au scroll).
- Fluidité : suppression des flous et backdrop-filter sur les éléments animés en continu ; images recompressées (maquette ~906 Ko).
- Mesures dans le panneau du navigateur (plafonné à ~30 fps) : image médiane 33 ms, p95 ~34 ms sur tout le parcours.
