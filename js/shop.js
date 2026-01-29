/**
 * Module de gestion des boutiques
 * Gère les achats et les interactions avec les marchands
 */

import { CONFIG } from './config.js';
import { isNearWeaponMerchant, isNearShop } from './player.js';
import { addToInventory } from './inventory.js';

/**
 * Achete une épée
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function buySword(gameState) {
    if (!isNearWeaponMerchant(gameState)) {
        return { success: false, message: 'Approchez-vous du marchand d\'armes !' };
    }

    if (gameState.coins < CONFIG.WEAPONS.SWORD_PRICE) {
        return { success: false, message: 'Pièces insuffisantes !' };
    }

    gameState.coins -= CONFIG.WEAPONS.SWORD_PRICE;
    
    // Ajouter à l'inventaire (permet les doublons)
    addToInventory(gameState, 'weapon', 'sword');
    
    // Équiper automatiquement si aucune arme n'est équipée
    if (!gameState.equippedWeapon) {
        gameState.equippedWeapon = 'sword';
    }

    return { success: true, message: '⚔️ Épée de Bronze achetée ! Ajoutée à l\'inventaire' };
}

/**
 * Achete un bouclier
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function buyShield(gameState) {
    if (!isNearWeaponMerchant(gameState)) {
        return { success: false, message: 'Approchez-vous du marchand d\'armes !' };
    }

    if (gameState.coins < CONFIG.WEAPONS.SHIELD_PRICE) {
        return { success: false, message: 'Pièces insuffisantes !' };
    }

    gameState.coins -= CONFIG.WEAPONS.SHIELD_PRICE;
    
    // Ajouter à l'inventaire (permet les doublons)
    addToInventory(gameState, 'shield', 'shield');
    
    // Équiper automatiquement si aucun bouclier n'est équipé
    if (!gameState.equippedShield) {
        gameState.equippedShield = 'shield';
    }

    return { success: true, message: '🛡️ Bouclier acheté ! Ajouté à l\'inventaire' };
}

/**
 * Achete une serpe
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function buySerpe(gameState) {
    if (!isNearShop(gameState)) {
        return { success: false, message: 'Approchez-vous de la boutique !' };
    }

    if (gameState.coins < CONFIG.WEAPONS.SERPE_PRICE) {
        return { success: false, message: 'Pièces insuffisantes !' };
    }

    gameState.coins -= CONFIG.WEAPONS.SERPE_PRICE;
    
    // Ajouter à l'inventaire (permet les doublons)
    addToInventory(gameState, 'tool', 'serpe');

    return { success: true, message: '🌿 Serpe achetée ! Ajoutée à l\'inventaire' };
}

/**
 * Achete une pioche
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function buyPickaxe(gameState) {
    if (!isNearShop(gameState)) {
        return { success: false, message: 'Approchez-vous de la boutique !' };
    }

    if (gameState.coins < CONFIG.WEAPONS.PICKAXE_PRICE) {
        return { success: false, message: 'Pièces insuffisantes !' };
    }

    gameState.coins -= CONFIG.WEAPONS.PICKAXE_PRICE;
    
    // Ajouter à l'inventaire (permet les doublons)
    addToInventory(gameState, 'tool', 'pickaxe');

    return { success: true, message: '⛏️ Pioche achetée ! Ajoutée à l\'inventaire' };
}

/**
 * Achete une bouteille d'oxygène
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function buyBottle(gameState) {
    if (!isNearWeaponMerchant(gameState)) {
        return { success: false, message: 'Approchez-vous du marchand d\'armes !' };
    }

    if (gameState.coins < CONFIG.WEAPONS.BOTTLE_PRICE) {
        return { success: false, message: 'Pièces insuffisantes !' };
    }

    gameState.coins -= CONFIG.WEAPONS.BOTTLE_PRICE;
    
    // Ajouter à l'inventaire (permet les doublons)
    addToInventory(gameState, 'tool', 'bottle');

    return { success: true, message: '🫁 Bouteille d\'oxygène achetée ! Ajoutée à l\'inventaire' };
}

/**
 * Achete une lampe torche
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function buyTorch(gameState) {
    if (!isNearShop(gameState)) {
        return { success: false, message: 'Approchez-vous de la boutique !' };
    }

    if (gameState.coins < CONFIG.WEAPONS.TORCH_PRICE) {
        return { success: false, message: 'Pièces insuffisantes !' };
    }

    gameState.coins -= CONFIG.WEAPONS.TORCH_PRICE;
    
    // Ajouter à l'inventaire (permet les doublons)
    addToInventory(gameState, 'tool', 'torch');

    return { success: true, message: '🔦 Lampe torche achetée ! Ajoutée à l\'inventaire' };
}

/**
 * Achete un GPS
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function buyGPS(gameState) {
    if (!isNearShop(gameState)) {
        return { success: false, message: 'Approchez-vous de la boutique !' };
    }

    if (gameState.coins < CONFIG.WEAPONS.GPS_PRICE) {
        return { success: false, message: 'Pièces insuffisantes !' };
    }

    gameState.coins -= CONFIG.WEAPONS.GPS_PRICE;
    
    // Ajouter à l'inventaire (permet les doublons)
    addToInventory(gameState, 'tool', 'gps');

    return { success: true, message: '📍 GPS acheté ! Ajouté à l\'inventaire' };
}
