/**
 * Module de gestion du joueur
 * Gère la position, le déplacement et les interactions du joueur
 */

import { CONFIG } from './config.js';
import { isValidPosition, isMonsterAt, getMonsterAt } from './map.js';

/**
 * Déplace le joueur
 * @param {Object} gameState - État du jeu
 * @param {number} dx - Déplacement en X
 * @param {number} dy - Déplacement en Y
 * @param {Function} onCollision - Callback en cas de collision
 * @param {Function} onCombat - Callback en cas de combat
 * @returns {boolean} True si le déplacement a réussi
 */
export function movePlayer(gameState, dx, dy, onCollision, onCombat) {
    const newX = gameState.playerPos.x + dx;
    const newY = gameState.playerPos.y + dy;

    if (!isValidPosition(newX, newY)) {
        return false;
    }

    // Vérifier la collision avec un obstacle
    if (gameState.obstacles && gameState.obstacles.some(obs => obs.x === newX && obs.y === newY)) {
        return false; // Bloqué par un obstacle
    }

    // Vérifier la collision avec un monstre
    if (isMonsterAt(newX, newY, gameState.monsters)) {
        const monster = getMonsterAt(newX, newY, gameState.monsters);
        
        // Toujours déclencher un combat (avec ou sans arme)
        if (onCombat) {
            onCombat(monster);
        }
        // Ne pas se déplacer, le combat commence
        return false;
    }

    // Déplacer le joueur
    gameState.playerPos.x = newX;
    gameState.playerPos.y = newY;
    return true;
}

/**
 * Vérifie si le joueur est près du marchand d'armes
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
export function isNearWeaponMerchant(gameState) {
    const dx = Math.abs(gameState.playerPos.x - gameState.weaponMerchantPos.x);
    const dy = Math.abs(gameState.playerPos.y - gameState.weaponMerchantPos.y);
    return (dx <= 1 && dy <= 1);
}

/**
 * Vérifie si le joueur est à l'hôpital
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
export function isAtHospital(gameState) {
    return gameState.playerPos.x === gameState.hospitalPos.x &&
           gameState.playerPos.y === gameState.hospitalPos.y;
}

/**
 * Vérifie si le joueur est dans la salle du temps
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
export function isAtTimeRoom(gameState) {
    return gameState.playerPos.x === gameState.timeRoomPos.x &&
           gameState.playerPos.y === gameState.timeRoomPos.y;
}

/**
 * Vérifie si le joueur est au puits
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
export function isAtWell(gameState) {
    return gameState.playerPos.x === gameState.wellPos.x &&
           gameState.playerPos.y === gameState.wellPos.y;
}

/**
 * Vérifie si le joueur est au gisement
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
export function isAtMine(gameState) {
    return (gameState.playerPos.x === gameState.minePos.x &&
           gameState.playerPos.y === gameState.minePos.y) ||
           (gameState.mine2Pos && gameState.playerPos.x === gameState.mine2Pos.x &&
           gameState.playerPos.y === gameState.mine2Pos.y) ||
           (gameState.mine3Pos && gameState.playerPos.x === gameState.mine3Pos.x &&
           gameState.playerPos.y === gameState.mine3Pos.y);
}

/**
 * Vérifie si le joueur est au goulag
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
export function isAtGulag(gameState) {
    return gameState.playerPos.x === gameState.gulagPos.x &&
           gameState.playerPos.y === gameState.gulagPos.y;
}

/**
 * Vérifie si le joueur est sur l'arbre fruitier
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
export function isAtTree(gameState) {
    return (gameState.playerPos.x === gameState.treePos.x &&
           gameState.playerPos.y === gameState.treePos.y) ||
           (gameState.tree2Pos && gameState.playerPos.x === gameState.tree2Pos.x &&
           gameState.playerPos.y === gameState.tree2Pos.y) ||
           (gameState.tree3Pos && gameState.playerPos.x === gameState.tree3Pos.x &&
           gameState.playerPos.y === gameState.tree3Pos.y) ||
           (gameState.tree4Pos && gameState.playerPos.x === gameState.tree4Pos.x &&
           gameState.playerPos.y === gameState.tree4Pos.y) ||
           (gameState.tree5Pos && gameState.playerPos.x === gameState.tree5Pos.x &&
           gameState.playerPos.y === gameState.tree5Pos.y);
}

/**
 * Vérifie si le joueur est près de la boutique
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
export function isNearShop(gameState) {
    const dx = Math.abs(gameState.playerPos.x - gameState.shopPos.x);
    const dy = Math.abs(gameState.playerPos.y - gameState.shopPos.y);
    return (dx <= 1 && dy <= 1);
}

/**
 * Vérifie si le joueur est sur l'Antre des enfers
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
export function isAtHellgate(gameState) {
    return gameState.playerPos.x === gameState.hellgatePos.x &&
           gameState.playerPos.y === gameState.hellgatePos.y;
}

/**
 * Vérifie si le joueur est sur la forge
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
export function isAtForge(gameState) {
    return gameState.forgePos && gameState.playerPos.x === gameState.forgePos.x &&
           gameState.playerPos.y === gameState.forgePos.y;
}

/**
 * Détermine quelle mine est utilisée par le joueur
 * @param {Object} gameState - État du jeu
 * @returns {string|null} 'mine', 'mine2', 'mine3' ou null
 */
export function getCurrentMine(gameState) {
    if (gameState.playerPos.x === gameState.minePos.x &&
        gameState.playerPos.y === gameState.minePos.y) {
        return 'mine';
    }
    if (gameState.mine2Pos && gameState.playerPos.x === gameState.mine2Pos.x &&
        gameState.playerPos.y === gameState.mine2Pos.y) {
        return 'mine2';
    }
    if (gameState.mine3Pos && gameState.playerPos.x === gameState.mine3Pos.x &&
        gameState.playerPos.y === gameState.mine3Pos.y) {
        return 'mine3';
    }
    return null;
}

/**
 * Détermine quel arbre est utilisé par le joueur
 * @param {Object} gameState - État du jeu
 * @returns {string|null} 'tree', 'tree2', 'tree3', 'tree4', 'tree5' ou null
 */
export function getCurrentTree(gameState) {
    if (gameState.playerPos.x === gameState.treePos.x &&
        gameState.playerPos.y === gameState.treePos.y) {
        return 'tree';
    }
    if (gameState.tree2Pos && gameState.playerPos.x === gameState.tree2Pos.x &&
        gameState.playerPos.y === gameState.tree2Pos.y) {
        return 'tree2';
    }
    if (gameState.tree3Pos && gameState.playerPos.x === gameState.tree3Pos.x &&
        gameState.playerPos.y === gameState.tree3Pos.y) {
        return 'tree3';
    }
    if (gameState.tree4Pos && gameState.playerPos.x === gameState.tree4Pos.x &&
        gameState.playerPos.y === gameState.tree4Pos.y) {
        return 'tree4';
    }
    if (gameState.tree5Pos && gameState.playerPos.x === gameState.tree5Pos.x &&
        gameState.playerPos.y === gameState.tree5Pos.y) {
        return 'tree5';
    }
    return null;
}

/**
 * Gère le clic du joueur pour gagner des pièces
 * @param {Object} gameState - État du jeu
 * @returns {number} Nombre de pièces gagnées
 */
export function handlePlayerClick(gameState) {
    const coinsEarned = gameState.clickPower;
    gameState.coins += coinsEarned;
    gameState.totalClicks += 1;
    gameState.totalCoinsGenerated += coinsEarned;
    return coinsEarned;
}
