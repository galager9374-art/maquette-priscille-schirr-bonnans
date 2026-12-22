# Maquette Priscille Schirr-Bonnans (démo Bonsite)

- Fichier livrable : `index.html` (autonome, ~780 Ko). Régénérer : `cd build && node build.mjs`.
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

## Version « réalisations complètes » (22 décembre 2026)
- « Regards » et le carrousel « Ambiances » sont remplacés par quatre projets détaillés (`#realisations`) : surface, durée, budget, départ, réponse, matières.
- Tous les projets, chiffres et textes de projet sont des EXEMPLES, étiquetés dans la page. À remplacer par les vrais contenus avant toute mise en service, avec les encadrés `.demo` à supprimer.
- Curseur avant / après : `img/bain-avant.webp` est une image créée par IA à partir de la photo Pexels `bain.webp`. À remplacer par une vraie photo « avant ».
- `#paris` : contenu par type de projet et par quartier. Page d'exemple `architecte-interieur-paris-3/` (source `build/paris-3.html`). Paris 4, 10 et 11 restent à écrire.
- `node build.mjs` écrit directement `index.html` et la page de quartier.
- À la signature : retirer `noindex` sur les deux pages, relier le formulaire, ajouter un sitemap.
