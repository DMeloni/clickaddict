# Guide de validation du code

## Problème résolu

L'erreur `setupInventoryListeners is not defined` a été corrigée en :
1. Ajoutant l'import manquant dans `game.js`
2. Renommant l'import pour éviter le conflit de nom avec la méthode de classe

## Outils de validation

Pour éviter de découvrir les erreurs uniquement dans le navigateur, utilisez les scripts de validation :

### Installation

```bash
npm install
```

### Utilisation

```bash
# Validation complète (recommandé avant chaque commit)
npm test

# Ou individuellement
npm run validate        # Vérifie la syntaxe et les erreurs basiques
npm run check-imports   # Vérifie que tous les imports/exports sont valides
```

### Ce qui est vérifié

#### `npm run validate`
- ✅ Imports en double
- ✅ Exports en double
- ✅ Fichiers manquants
- ✅ Erreurs de syntaxe basiques

#### `npm run check-imports`
- ✅ Tous les modules importés existent
- ✅ Tous les exports importés existent dans le module source
- ✅ Chemins de modules valides

## Workflow recommandé

1. **Écrire le code**
2. **Exécuter `npm test`** avant de tester dans le navigateur
3. **Corriger les erreurs** détectées
4. **Tester dans le navigateur** seulement après validation

## Exemples d'erreurs détectées

### Import en double
```javascript
// ❌ ERREUR
import { CONFIG } from './config.js';
import { CONFIG } from './config.js';  // Duplicate!
```

### Export manquant
```javascript
// ❌ ERREUR
// Dans game.js
import { maFonction } from './autre.js';

// Dans autre.js - maFonction n'existe pas!
```

### Module introuvable
```javascript
// ❌ ERREUR
import { CONFIG } from './config-typo.js';  // Fichier n'existe pas
```

## Intégration dans votre workflow

Ajoutez la validation dans votre éditeur ou avant chaque commit :

```bash
# Dans votre .git/hooks/pre-commit (optionnel)
#!/bin/sh
npm test || exit 1
```
