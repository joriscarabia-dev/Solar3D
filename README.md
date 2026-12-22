# Solar-3D — Laniakeon Solar

Expérience WebGL procédurale inspirée de Laniakeon Solar : un soleil lumineux émet des atomes qui forment des chaînes ramifiées et un organisme spatial en expansion.

Cette version est une réinterprétation créée à partir du manifeste, de la configuration Capacitor et de la page HTML fournis. Ce n’est pas une restauration du code source original.

## Fonctionnalités

- Soleil 3D animé avec couronne lumineuse, prominences, halo et bloom ;
- ciel étoilé et nébuleuses générés localement ;
- croissance procédurale déterministe d’atomes et de branches ;
- émissions de particules et ondes d’éruption ;
- orbite à la souris ou au doigt, zoom par molette ou pincement ;
- toucher le soleil pour déclencher une éruption ;
- commandes Pause, Éruption et Régénérer ;
- panneau de diagnostic avec croissance, particules, branches et FPS ;
- interface responsive, navigation clavier et respect de `prefers-reduced-motion` ;
- aucun asset distant ni backend requis.

## Stack technique

- React 18 ;
- Three.js avec OrbitControls et UnrealBloomPass ;
- Vite ;
- tests unitaires avec `node:test`.

## Démarrage

```bash
npm install
npm run dev
```

Vite affiche ensuite l’adresse locale du serveur de développement.

## Vérifications

```bash
npm test
npm run build
npm run preview
```

## Commandes

- **Espace** : pause ou reprise ;
- **E** : éruption solaire ;
- **R** : nouvel organisme ;
- **Échap** : fermer le diagnostic.

## Structure

- `src/three/SolarExperience.js` : rendu Three.js, particules, soleil et cycle d’animation ;
- `src/simulation/organism.js` : génération déterministe des atomes, branches et liens ;
- `src/simulation/growth.js` : croissance et étapes biologiques ;
- `src/components/SolarCanvas.jsx` : cycle de vie React du moteur 3D ;
- `src/App.jsx` : interface et commandes ;
- `src/styles.css` : mise en page responsive et accessible.
