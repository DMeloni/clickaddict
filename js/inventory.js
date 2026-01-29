/**
 * Module de gestion de l'inventaire
 * Gère l'inventaire et l'équipement du joueur
 */

import { CONFIG } from './config.js';

/**
 * Équipe une arme
 * @param {Object} gameState - État du jeu
 * @param {string} weaponType - Type d'arme ('sword' ou null)
 * @returns {Object} Résultat de l'équipement
 */
export function equipWeapon(gameState, weaponType) {
    if (weaponType === null) {
        // Retirer l'arme
        gameState.equippedWeapon = null;
        gameState.clickPower = 1;
        return { success: true, message: 'Arme retirée' };
    }

    if (!gameState.inventory || !gameState.inventory.weapons) {
        return { success: false, message: 'Aucune arme dans l\'inventaire' };
    }

    if (!gameState.inventory.weapons.includes(weaponType)) {
        return { success: false, message: 'Arme non possédée' };
    }

    gameState.equippedWeapon = weaponType;

    return { success: true, message: 'Arme équipée' };
}

/**
 * Équipe un bouclier
 * @param {Object} gameState - État du jeu
 * @param {string} shieldType - Type de bouclier ('shield' ou null)
 * @returns {Object} Résultat de l'équipement
 */
export function equipShield(gameState, shieldType) {
    if (shieldType === null) {
        // Retirer le bouclier
        gameState.equippedShield = null;
        return { success: true, message: 'Bouclier retiré' };
    }

    if (!gameState.inventory || !gameState.inventory.shields) {
        return { success: false, message: 'Aucun bouclier dans l\'inventaire' };
    }

    if (!gameState.inventory.shields.includes(shieldType)) {
        return { success: false, message: 'Bouclier non possédé' };
    }

    gameState.equippedShield = shieldType;
    return { success: true, message: 'Bouclier équipé' };
}

/**
 * Ajoute un objet à l'inventaire
 * @param {Object} gameState - État du jeu
 * @param {string} type - Type d'objet ('weapon' ou 'shield')
 * @param {string} item - Nom de l'objet
 */
export function addToInventory(gameState, type, item) {
    if (!gameState.inventory) {
        gameState.inventory = {
            weapons: [],
            shields: [],
            tools: []
        };
    }

    // Initialiser tools si nécessaire
    if (!gameState.inventory.tools) {
        gameState.inventory.tools = [];
    }

    // Permet d'ajouter plusieurs fois le même objet
    if (type === 'weapon') {
        gameState.inventory.weapons.push(item);
    } else if (type === 'shield') {
        gameState.inventory.shields.push(item);
    } else if (type === 'tool') {
        gameState.inventory.tools.push(item);
    }
}

/**
 * Initialise l'inventaire par défaut
 * @returns {Object} Inventaire vide
 */
export function initializeInventory() {
    return {
        weapons: [],
        shields: [],
        tools: []
    };
}

/**
 * Vérifie si le joueur possède un outil
 * @param {Object} gameState - État du jeu
 * @param {string} toolName - Nom de l'outil ('serpe', 'pickaxe' ou 'bottle')
 * @returns {boolean}
 */
export function hasTool(gameState, toolName) {
    if (!gameState.inventory || !gameState.inventory.tools) {
        return false;
    }
    return gameState.inventory.tools.includes(toolName);
}

/**
 * Équipe une bouteille d'oxygène
 * @param {Object} gameState - État du jeu
 * @param {string} bottleType - Type de bouteille ('bottle' ou null)
 * @returns {Object} Résultat de l'équipement
 */
export function equipBottle(gameState, bottleType) {
    if (bottleType === null) {
        // Retirer la bouteille
        gameState.equippedBottle = null;
        return { success: true, message: 'Bouteille retirée' };
    }

    if (!gameState.inventory || !gameState.inventory.tools) {
        return { success: false, message: 'Aucune bouteille dans l\'inventaire' };
    }

    if (!gameState.inventory.tools.includes(bottleType)) {
        return { success: false, message: 'Bouteille non possédée' };
    }

    gameState.equippedBottle = bottleType;
    return { success: true, message: 'Bouteille équipée' };
}

/**
 * Calcule la durée maximale du timer en fonction de la bouteille équipée
 * @param {Object} gameState - État du jeu
 * @returns {number} Durée maximale en secondes
 */
export function getMaxTimerDuration(gameState) {
    let maxDuration = CONFIG.TIMER.DURATION;
    if (gameState.equippedBottle === 'bottle') {
        maxDuration += CONFIG.WEAPONS.BOTTLE_BONUS;
    }
    return maxDuration;
}

/**
 * Équipe une lampe torche
 * @param {Object} gameState - État du jeu
 * @param {string} torchType - Type de lampe torche ('torch' ou null)
 * @returns {Object} Résultat de l'équipement
 */
export function equipTorch(gameState, torchType) {
    if (torchType === null) {
        // Retirer la lampe torche
        gameState.equippedTorch = null;
        return { success: true, message: 'Lampe torche retirée' };
    }

    if (!gameState.inventory || !gameState.inventory.tools) {
        return { success: false, message: 'Aucune lampe torche dans l\'inventaire' };
    }

    if (!gameState.inventory.tools.includes(torchType)) {
        return { success: false, message: 'Lampe torche non possédée' };
    }

    gameState.equippedTorch = torchType;
    return { success: true, message: 'Lampe torche équipée' };
}

/**
 * Équipe un GPS
 * @param {Object} gameState - État du jeu
 * @param {string} gpsType - Type de GPS ('gps' ou null)
 * @returns {Object} Résultat de l'équipement
 */
export function equipGPS(gameState, gpsType) {
    if (gpsType === null) {
        // Retirer le GPS
        gameState.equippedGPS = null;
        return { success: true, message: 'GPS retiré' };
    }

    if (!gameState.inventory || !gameState.inventory.tools) {
        return { success: false, message: 'Aucun GPS dans l\'inventaire' };
    }

    if (!gameState.inventory.tools.includes(gpsType)) {
        return { success: false, message: 'GPS non possédé' };
    }

    gameState.equippedGPS = gpsType;
    return { success: true, message: 'GPS équipé' };
}

/**
 * Améliore une arme dans l'inventaire
 * @param {Object} gameState - État du jeu
 * @param {number} weaponIndex - Index de l'arme dans l'inventaire
 * @returns {Object} Résultat de l'amélioration
 */
export function upgradeWeapon(gameState, weaponIndex) {
    if (!gameState.forgeWorker) {
        return { success: false, message: 'Aucun forgeron dans la forge !' };
    }
    
    if (!gameState.inventory || !gameState.inventory.weapons) {
        return { success: false, message: 'Aucune arme dans l\'inventaire' };
    }
    
    if (weaponIndex < 0 || weaponIndex >= gameState.inventory.weapons.length) {
        return { success: false, message: 'Arme invalide' };
    }
    
    const weapon = gameState.inventory.weapons[weaponIndex];
    
    // Initialiser les améliorations si nécessaire
    if (!gameState.weaponUpgrades) {
        gameState.weaponUpgrades = {};
    }
    
    const upgradeCount = gameState.weaponUpgrades[weaponIndex] || 0;
    
    if (upgradeCount >= CONFIG.FORGE.MAX_UPGRADES) {
        return { success: false, message: 'Arme déjà au niveau maximum !' };
    }
    
    const upgradeCost = CONFIG.FORGE.BASE_UPGRADE_COST * (upgradeCount + 1);
    
    if (gameState.coins < upgradeCost) {
        return { success: false, message: `Pièces insuffisantes ! (${upgradeCost} 🪙 requis)` };
    }
    
    // Déduire les pièces
    gameState.coins -= upgradeCost;
    
    // Augmenter le niveau d'amélioration
    gameState.weaponUpgrades[weaponIndex] = upgradeCount + 1;
    
    const newUpgradeCount = upgradeCount + 1;
    const damageBonus = newUpgradeCount * CONFIG.FORGE.UPGRADE_DAMAGE_BONUS;
    
    return { 
        success: true, 
        message: `Arme améliorée ! (+${damageBonus} dégâts, niveau ${newUpgradeCount}/${CONFIG.FORGE.MAX_UPGRADES})` 
    };
}

/**
 * Obtient le bonus de dégâts d'une arme améliorée
 * @param {Object} gameState - État du jeu
 * @param {string} weaponType - Type d'arme
 * @returns {number} Bonus de dégâts
 */
export function getWeaponUpgradeBonus(gameState, weaponType) {
    if (!gameState.weaponUpgrades || !gameState.inventory || !gameState.inventory.weapons) {
        return 0;
    }
    
    // Trouver l'index de l'arme dans l'inventaire
    const weaponIndex = gameState.inventory.weapons.indexOf(weaponType);
    if (weaponIndex === -1) {
        return 0;
    }
    
    const upgradeCount = gameState.weaponUpgrades[weaponIndex] || 0;
    return upgradeCount * CONFIG.FORGE.UPGRADE_DAMAGE_BONUS;
}
