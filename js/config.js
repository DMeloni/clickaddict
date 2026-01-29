/**
 * Configuration du jeu
 * Contient toutes les constantes et valeurs de configuration
 */

export const CONFIG = {
    // Dimensions de la carte
    MAP_WIDTH: 50, // 25 * 2
    MAP_HEIGHT: 30, // 20 * 1.5

    // Prix des armes et outils
    WEAPONS: {
        SWORD_PRICE: 50,
        SHIELD_PRICE: 30,
        SERPE_PRICE: 30, // Serpe pour cueillir
        PICKAXE_PRICE: 30, // Pioche pour miner
        BOTTLE_PRICE: 50, // Bouteille d'oxygène
        TORCH_PRICE: 40, // Lampe torche
        GPS_PRICE: 35, // GPS pour afficher les coordonnées
        SWORD_DAMAGE: 15, // Dégâts supplémentaires de l'épée en combat
        SHIELD_DEFENSE: 0.5, // Réduction de 50% des dégâts
        BOTTLE_BONUS: 60 // Bonus d'oxygène en secondes
    },

    // Configuration du combat
    COMBAT: {
        BASE_DAMAGE: 5,
        BASE_MONSTER_DAMAGE: 10,
        MONSTER_DAMAGE: {
            goblin: 8,
            orc: 15,
            hellgate: 30
        },
        MONSTER_HP: {
            goblin: 20,
            orc: 40,
            hellgate: 200
        },
        MONSTER_REWARD: {
            goblin: 10,
            orc: 25
        }
    },

    // Configuration du joueur
    PLAYER: {
        MAX_HP: 100,
        STARTING_HP: 100,
        HEAL_COST: 10, // Coût de la guérison en pièces
        HEAL_AMOUNT: 50 // Points de santé restaurés
    },

    // Positions initiales
    POSITIONS: {
        PLAYER: { x: 2, y: 2 },
        WEAPON_MERCHANT: { x: 5, y: 15 },
        HOSPITAL: { x: 12, y: 2 },
        TIME_ROOM: { x: 15, y: 8 },
        WELL: { x: 8, y: 10 },
        MINE: { x: 18, y: 5 },
        GULAG: { x: 12, y: 10 },
        TREE: { x: 5, y: 8 },
        SHOP: { x: 20, y: 12 },
        HELLGATE: { x: 25, y: 15 },
        FORGE: { x: 30, y: 10 }
    },
    
    // Configuration de la forge
    FORGE: {
        BASE_UPGRADE_COST: 20, // Coût de base pour améliorer une arme
        MAX_UPGRADES: 10, // Nombre maximum d'améliorations
        UPGRADE_DAMAGE_BONUS: 2 // Bonus de dégâts par amélioration
    },

    // Monstres initiaux
    INITIAL_MONSTERS: [
        { x: 8, y: 8, type: 'goblin' },
        { x: 15, y: 5, type: 'orc' },
        { x: 10, y: 12, type: 'goblin' },
        { x: 18, y: 10, type: 'orc' },
        { x: 6, y: 18, type: 'goblin' }
    ],

    // Intervalles de sauvegarde
    SAVE: {
        AUTO_INTERVAL: 5000, // 5 secondes
        COOKIE_EXPIRY_DAYS: 365
    },

    // Intervalles de mise à jour
    UPDATE: {
        WORKER_CHECK: 1000 // Vérifier toutes les secondes
    },

    // Configuration du timer
    TIMER: {
        DURATION: 60 // Durée en secondes
    },

    // Configuration du recrutement
    RECRUITMENT: {
        FOOD_COST: 10 // Coût en nourriture pour recruter un villageois
    },

    // Configuration de l'arbre fruitier
    TREE: {
        MAX_FOOD: 100 // Nombre maximum de nourritures dans l'arbre
    },

    // Configuration du puits
    WELL: {
        MAX_COINS: 100 // Nombre maximum de pièces dans le puits
    },

    // Configuration de la mine
    MINE: {
        MAX_COINS: 200 // Nombre maximum de pièces dans la mine
    }
};
