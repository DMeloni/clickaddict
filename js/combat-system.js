/**
 * Module de gestion du système de combat au tour par tour
 * Gère l'interface et la logique du combat
 */

import { CONFIG } from './config.js';
import { calculatePlayerDamage, calculateDamageReceived } from './combat.js';

/**
 * État du combat
 */
let combatState = null;

/**
 * Initialise un combat
 * @param {Object} gameState - État du jeu
 * @param {Object} monster - Monstre à combattre
 * @returns {Object} État du combat
 */
export function initCombat(gameState, monster) {
    combatState = {
        monster: { ...monster },
        playerHP: gameState.playerHP,
        playerMaxHP: gameState.playerMaxHP,
        isPlayerTurn: true,
        isDefending: false,
        turn: 1,
        log: []
    };

    // Initialiser les HP du monstre s'ils n'existent pas
    if (!combatState.monster.hp) {
        combatState.monster.hp = CONFIG.COMBAT.MONSTER_HP[monster.type] || CONFIG.COMBAT.MONSTER_HP.goblin;
    }
    if (!combatState.monster.maxHp) {
        combatState.monster.maxHp = combatState.monster.hp;
    }

    addCombatLog(`Un ${monster.type} apparaît ! Le combat commence !`);
    
    return combatState;
}

/**
 * Obtient l'état actuel du combat
 * @returns {Object|null} État du combat
 */
export function getCombatState() {
    return combatState;
}

/**
 * Réinitialise l'état du combat
 */
export function resetCombat() {
    combatState = null;
}

/**
 * Ajoute un message au journal de combat
 * @param {string} message - Message à ajouter
 */
export function addCombatLog(message) {
    if (combatState) {
        combatState.log.push({
            turn: combatState.turn,
            message: message,
            timestamp: Date.now()
        });
    }
}

/**
 * Le joueur attaque
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'attaque
 */
export function playerAttack(gameState) {
    if (!combatState || !combatState.isPlayerTurn) {
        return { success: false, message: 'Ce n\'est pas votre tour !' };
    }

    if (!gameState.equippedWeapon) {
        addCombatLog('❌ Vous devez équiper une arme pour attaquer !');
        return { success: false, message: 'Équipez une arme d\'abord !' };
    }

    const damage = calculatePlayerDamage(gameState);
    combatState.monster.hp = Math.max(0, combatState.monster.hp - damage);
    
    addCombatLog(`⚔️ Vous attaquez et infligez ${damage} dégâts !`);

    if (combatState.monster.hp <= 0) {
        const reward = CONFIG.COMBAT.MONSTER_REWARD[combatState.monster.type] || 10;
        gameState.coins += reward;
        addCombatLog(`✅ ${combatState.monster.type} vaincu ! +${reward} pièces`);
        return { 
            success: true, 
            killed: true, 
            reward: reward,
            message: `Monstre tué ! +${reward} pièces`
        };
    }

    combatState.isPlayerTurn = false;
    combatState.isDefending = false;

    return { 
        success: true, 
        killed: false,
        damage: damage,
        monsterWillAttack: true // Indique que le monstre va attaquer
    };
}

/**
 * Le joueur se défend
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de la défense
 */
export function playerDefend(gameState) {
    if (!combatState || !combatState.isPlayerTurn) {
        return { success: false, message: 'Ce n\'est pas votre tour !' };
    }

    combatState.isDefending = true;
    addCombatLog('🛡️ Vous vous mettez en position défensive !');
    
    combatState.isPlayerTurn = false;

    return { 
        success: true, 
        message: 'Défense activée',
        monsterWillAttack: true // Indique que le monstre va attaquer
    };
}

/**
 * Le joueur fuit
 * @returns {Object} Résultat de la fuite
 */
export function playerFlee() {
    if (!combatState) {
        return { success: false, message: 'Aucun combat en cours' };
    }

    const fleeChance = 0.7; // 70% de chance de fuir
    if (Math.random() < fleeChance) {
        addCombatLog('🏃 Vous réussissez à fuir !');
        resetCombat();
        return { success: true, fled: true, message: 'Vous avez fui le combat' };
    } else {
        addCombatLog('❌ Échec de la fuite ! Le monstre vous attaque !');
        combatState.isPlayerTurn = false;
        return { success: false, fled: false, message: 'Échec de la fuite' };
    }
}

/**
 * Tour du monstre
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat du tour du monstre
 */
export function monsterTurn(gameState) {
    if (!combatState) return { isDead: false, damage: 0 };

    const damage = calculateDamageReceived(gameState, combatState.monster);
    
    // Réduction des dégâts si le joueur se défend
    let finalDamage = damage;
    if (combatState.isDefending) {
        finalDamage = Math.floor(damage * 0.5); // 50% de réduction
        addCombatLog(`🛡️ Votre défense réduit les dégâts de ${damage} à ${finalDamage} !`);
    }

    combatState.playerHP = Math.max(0, combatState.playerHP - finalDamage);
    gameState.playerHP = combatState.playerHP;

    if (finalDamage > 0) {
        addCombatLog(`💥 ${combatState.monster.type} vous attaque et inflige ${finalDamage} dégâts !`);
    }

    if (combatState.playerHP <= 0) {
        addCombatLog('💀 Vous êtes vaincu !');
        return { isDead: true };
    }

    combatState.isPlayerTurn = true;
    combatState.turn++;
    combatState.isDefending = false;

    return { isDead: false, damage: finalDamage };
}


/**
 * Vérifie si le combat est terminé
 * @returns {boolean}
 */
export function isCombatFinished() {
    if (!combatState) return true;
    return combatState.monster.hp <= 0 || combatState.playerHP <= 0;
}
