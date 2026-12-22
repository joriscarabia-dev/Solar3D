# Solar-3D

Application éducative pour visualiser :

- **les échelles de distances dans l'Univers**, des objets proches (Terre, Système solaire) jusqu'aux plus grandes structures cosmiques (superamas, univers observable) ;
- **les signatures spectrales des éléments chimiques** (raies d'émission et d'absorption), telles qu'utilisées en spectroscopie astronomique.

## Module 1 — Échelles de distances (Three.js)

Une scène 3D orthographique où l'abscisse est le logarithme de la distance en mètres :

- curseur de zoom continu du mètre (10⁰) à l'horizon de l’Univers observable (10²⁷ m), avec raccourcis vers les échelles remarquables (Système solaire, étoiles voisines, Voie lactée, amas et superamas…) ;
- 17 objets cliquables (ISS, Lune, Soleil, Voyager 1, Proxima du Centaure, Sagittarius A*, Andromède, Laniakea…) avec fiche détaillée : distance, taille, temps de trajet de la lumière et conversions (m, km, UA, années-lumière).

## Module 2 — Signatures spectrales (D3.js)

Un visualisateur de raies spectrales pour 10 éléments (H, He, C, N, O, Ne, Na, Mg, Ca, Fe) :

- modes **émission** (raies brillantes sur fond noir) et **absorption** (raies sombres sur spectre continu coloré) ;
- domaines UV, visible, infrarouge proche ou UV → IR combiné ;
- comparaison multi-éléments, info-bulle par raie (longueur d'onde, transition, intensité) ;
- curseur de **décalage vers le rouge** (z) pour simuler l'effet Doppler et l'expansion de l'Univers.

## Stack technique

- [React](https://react.dev/) — interface utilisateur
- [Three.js](https://threejs.org/) — visualisation 3D des échelles de distances
- [D3.js](https://d3js.org/) — rendu interactif des spectres
- [Vite](https://vite.dev/) — build et serveur de développement

## Démarrage

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```
