/**
 * Module de gestion des monstres
 * Gère les monstres sur la carte
 */

import { CONFIG } from './config.js';

/**
 * Génère une position aléatoire pour un monstre
 * @param {Array} usedPositions - Positions déjà utilisées
 * @returns {Object} Position {x, y}
 */
function getRandomMonsterPosition(usedPositions = []) {
    let x, y;
    let attempts = 0;
    const maxAttempts = 1000;
    
    do {
        x = Math.floor(Math.random() * CONFIG.MAP_WIDTH);
        y = Math.floor(Math.random() * CONFIG.MAP_HEIGHT);
        attempts++;
    } while (
        attempts < maxAttempts &&
        usedPositions.some(pos => pos.x === x && pos.y === y)
    );
    
    return { x, y };
}

/**
 * Initialise les monstres par défaut
 * @param {Array} usedPositions - Positions déjà utilisées par les éléments de la carte
 * @returns {Array} Liste des monstres initiaux
 */
export function initializeMonsters(usedPositions = []) {
    const monsters = [];
    const monsterTypes = ['goblin', 'orc'];
    
    // Créer 3 fois plus de monstres que dans INITIAL_MONSTERS
    const numberOfMonsters = CONFIG.INITIAL_MONSTERS.length * 3;
    
    // Créer les monstres avec des positions aléatoires
    for (let i = 0; i < numberOfMonsters; i++) {
        const position = getRandomMonsterPosition(usedPositions);
        usedPositions.push(position);
        
        // Utiliser le type du monstre correspondant dans INITIAL_MONSTERS, ou aléatoire
        const baseMonsterIndex = i % CONFIG.INITIAL_MONSTERS.length;
        const monsterType = CONFIG.INITIAL_MONSTERS[baseMonsterIndex]?.type || monsterTypes[Math.floor(Math.random() * monsterTypes.length)];
        
        monsters.push({
            x: position.x,
            y: position.y,
            type: monsterType,
            hp: CONFIG.COMBAT.MONSTER_HP[monsterType] || CONFIG.COMBAT.MONSTER_HP.goblin,
            nextMoveTime: Date.now() + (10000 + Math.random() * 5000) // Timer individuel : 10-15 secondes
        });
    }
    
    return monsters;
}

/**
 * Vérifie si une position contient un monstre
 * @param {number} x - Coordonnée X
 * @param {number} y - Coordonnée Y
 * @param {Array} monsters - Liste des monstres
 * @returns {boolean}
 */
export function hasMonsterAt(x, y, monsters) {
    return monsters.some(m => m.x === x && m.y === y);
}

/**
 * Vérifie si une position est occupée (joueur, monstre, ou élément de carte)
 * @param {number} x - Coordonnée X
 * @param {number} y - Coordonnée Y
 * @param {Object} gameState - État du jeu
 * @param {Object} excludeMonster - Monstre à exclure de la vérification (pour éviter de se bloquer soi-même)
 * @returns {boolean}
 */
function isPositionOccupied(x, y, gameState, excludeMonster = null) {
    // Vérifier les limites de la carte
    if (x < 0 || x >= CONFIG.MAP_WIDTH || y < 0 || y >= CONFIG.MAP_HEIGHT) {
        return true;
    }

    // Vérifier si c'est la position du joueur
    if (gameState.playerPos.x === x && gameState.playerPos.y === y) {
        return true;
    }

    // Vérifier si c'est un élément de la carte
    const mapElements = [
        gameState.weaponMerchantPos,
        gameState.hospitalPos,
        gameState.timeRoomPos,
        gameState.wellPos,
        gameState.minePos,
        gameState.mine2Pos,
        gameState.mine3Pos,
        gameState.gulagPos,
        gameState.treePos,
        gameState.tree2Pos,
        gameState.tree3Pos,
        gameState.tree4Pos,
        gameState.tree5Pos,
        gameState.shopPos,
        gameState.hellgatePos,
        gameState.forgePos
    ].filter(pos => pos); // Filtrer les positions undefined

    if (mapElements.some(pos => pos && pos.x === x && pos.y === y)) {
        return true;
    }

    // Vérifier si c'est un obstacle
    if (gameState.obstacles && gameState.obstacles.some(obs => obs.x === x && obs.y === y)) {
        return true;
    }

    // Vérifier si c'est occupé par un autre monstre
    if (hasMonsterAt(x, y, gameState.monsters)) {
        // Exclure le monstre actuel de la vérification
        if (excludeMonster && excludeMonster.x === x && excludeMonster.y === y) {
            return false;
        }
        return true;
    }

    return false;
}

/**
 * Calcule la direction vers le joueur
 * @param {Object} monster - Monstre
 * @param {Object} playerPos - Position du joueur
 * @returns {Object} Direction {dx, dy}
 */
function getDirectionToPlayer(monster, playerPos) {
    const dx = playerPos.x - monster.x;
    const dy = playerPos.y - monster.y;

    // Normaliser la direction (un seul mouvement par axe)
    let moveX = 0;
    let moveY = 0;

    if (Math.abs(dx) > Math.abs(dy)) {
        // Priorité au mouvement horizontal
        moveX = dx > 0 ? 1 : -1;
    } else if (dy !== 0) {
        // Priorité au mouvement vertical
        moveY = dy > 0 ? 1 : -1;
    } else if (dx !== 0) {
        // Si dy est 0, on bouge horizontalement
        moveX = dx > 0 ? 1 : -1;
    }

    return { dx: moveX, dy: moveY };
}

/**
 * Génère une direction aléatoire
 * @returns {Object} Direction {dx, dy}
 */
function getRandomDirection() {
    const directions = [
        { dx: 0, dy: -1 }, // Haut
        { dx: 0, dy: 1 },  // Bas
        { dx: -1, dy: 0 }, // Gauche
        { dx: 1, dy: 0 }   // Droite
    ];
    return directions[Math.floor(Math.random() * directions.length)];
}

/**
 * Déplace un monstre individuel
 * @param {Object} monster - Monstre à déplacer
 * @param {Object} gameState - État du jeu
 */
function moveSingleMonster(monster, gameState) {
    // Décider si on va vers le joueur (2/3) ou aléatoirement (1/3)
    const moveToPlayer = Math.random() < 2/3;

    let direction;
    if (moveToPlayer) {
        direction = getDirectionToPlayer(monster, gameState.playerPos);
    } else {
        direction = getRandomDirection();
    }

    const newX = monster.x + direction.dx;
    const newY = monster.y + direction.dy;

    // Vérifier si la nouvelle position est libre
    if (!isPositionOccupied(newX, newY, gameState, monster)) {
        monster.x = newX;
        monster.y = newY;
    } else {
        // Si la direction choisie est bloquée, essayer les autres directions
        const alternativeDirections = [
            { dx: 0, dy: -1 }, // Haut
            { dx: 0, dy: 1 },  // Bas
            { dx: -1, dy: 0 }, // Gauche
            { dx: 1, dy: 0 }   // Droite
        ];

        // Mélanger les directions pour plus de variété
        alternativeDirections.sort(() => Math.random() - 0.5);

        let moved = false;
        for (const altDir of alternativeDirections) {
            const altX = monster.x + altDir.dx;
            const altY = monster.y + altDir.dy;
            if (!isPositionOccupied(altX, altY, gameState, monster)) {
                monster.x = altX;
                monster.y = altY;
                moved = true;
                break;
            }
        }
        // Si aucune direction n'est disponible, le monstre reste sur place
    }
    
    // Programmer le prochain mouvement de ce monstre (10-15 secondes)
    monster.nextMoveTime = Date.now() + (10000 + Math.random() * 5000);
}

/**
 * Vérifie et déplace les monstres dont le timer est écoulé
 * @param {Object} gameState - État du jeu
 */
export function checkAndMoveMonsters(gameState) {
    if (!gameState.monsters || gameState.monsters.length === 0) {
        return;
    }

    const now = Date.now();
    
    // Vérifier chaque monstre individuellement
    for (const monster of gameState.monsters) {
        // Initialiser nextMoveTime si ce n'est pas déjà fait (pour compatibilité)
        if (!monster.nextMoveTime) {
            monster.nextMoveTime = now + (10000 + Math.random() * 5000);
        }
        
        // Si le timer de ce monstre est écoulé, le déplacer
        if (now >= monster.nextMoveTime) {
            moveSingleMonster(monster, gameState);
        }
    }
}
