# ClickAddict - Jeu RPG ASCII

Jeu vidéo addictif en mode ASCII avec dimension RPG.

## Structure du projet

```
clickaddict/
├── index.html          # Structure HTML uniquement
├── css/
│   └── styles.css      # Tous les styles CSS
├── js/
│   ├── config.js       # Configuration et constantes
│   ├── storage.js      # Gestion de la sauvegarde (cookies)
│   ├── map.js          # Gestion de la carte du monde
│   ├── player.js       # Gestion du joueur (position, déplacement)
│   ├── monsters.js     # Gestion des monstres
│   ├── shop.js         # Gestion des boutiques
│   ├── autoclickers.js # Gestion des autoclickers
│   ├── combat.js       # Gestion du combat
│   ├── inventory.js    # Gestion de l'inventaire
│   ├── ui.js           # Gestion de l'interface utilisateur
│   └── game.js         # Logique principale et initialisation
├── scripts/
│   ├── validate.js     # Script de validation du code
│   └── check-imports.js # Vérification des imports/exports
├── .cursorrules        # Règles de développement
└── README.md           # Ce fichier
```

## Installation

```bash
npm install
```

## Validation du code

Avant de tester dans le navigateur, validez le code :

```bash
# Validation complète
npm test

# Ou individuellement
npm run validate        # Vérifie la syntaxe et les erreurs
npm run check-imports   # Vérifie les imports/exports
```

## Utilisation

Ouvrir `index.html` dans un navigateur moderne supportant les modules ES6.

**Important** : Les modules ES6 nécessitent un serveur HTTP. Voir `SERVEUR.md` pour les instructions.

## Architecture

Le projet suit une architecture modulaire avec séparation claire des responsabilités :

### Modules JavaScript

- **config.js** : Toutes les constantes et valeurs de configuration
- **storage.js** : Gestion de la persistance (cookies, sauvegarde/chargement)
- **map.js** : Affichage et logique de la carte du monde
- **player.js** : Gestion du joueur (déplacement, interactions)
- **monsters.js** : Gestion des monstres sur la carte
- **shop.js** : Logique des boutiques et achats
- **autoclickers.js** : Système de génération automatique de pièces
- **combat.js** : Système de combat avec les monstres
- **inventory.js** : Gestion de l'inventaire et équipement
- **ui.js** : Toutes les manipulations DOM et l'affichage
- **game.js** : Coordonne tous les modules et gère le cycle de vie

### Principes

- **Séparation des responsabilités** : Chaque module a une responsabilité unique
- **Pas de dépendances circulaires** : Architecture en couches claire
- **État centralisé** : L'état du jeu est géré dans `game.js`
- **Manipulation DOM isolée** : Toutes les opérations DOM dans `ui.js`
- **Validation des données** : Validation systématique des entrées et états

## Développement

Voir `.cursorrules` pour les règles de développement et les bonnes pratiques.

### Workflow recommandé

1. Écrire le code
2. Exécuter `npm test` pour valider
3. Corriger les erreurs détectées
4. Tester dans le navigateur
