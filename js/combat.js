/**
 * Module de gestion du combat
 * Gère les combats avec les monstres
 */

import { CONFIG } from './config.js';
import { getWeaponUpgradeBonus } from './inventory.js';

/**
 * Calcule les dégâts infligés par le joueur
 * @param {Object} gameState - État du jeu
 * @returns {number} Dégâts infligés
 */
export function calculatePlayerDamage(gameState) {
    let damage = CONFIG.COMBAT.BASE_DAMAGE;
    
    if (gameState.equippedWeapon === 'sword') {
        damage += CONFIG.WEAPONS.SWORD_DAMAGE;
        // Ajouter le bonus d'amélioration
        damage += getWeaponUpgradeBonus(gameState, 'sword');
    }
    
    return damage;
}

/**
 * Calcule les dégâts reçus par le joueur
 * @param {Object} gameState - État du jeu
 * @param {Object} monster - Monstre attaquant
 * @returns {number} Dégâts reçus
 */
export function calculateDamageReceived(gameState, monster) {
    // Utiliser les dégâts améliorés si disponibles (monstres de l'antre), sinon les dégâts de base
    let damage = monster.baseDamage || CONFIG.COMBAT.MONSTER_DAMAGE[monster.type] || CONFIG.COMBAT.BASE_MONSTER_DAMAGE;
    
    if (gameState.equippedShield === 'shield') {
        damage = Math.floor(damage * (1 - CONFIG.WEAPONS.SHIELD_DEFENSE));
    }
    
    return Math.max(1, damage);
}

/**
 * Attaque un monstre
 * @param {Object} gameState - État du jeu
 * @param {Object} monster - Monstre à attaquer
 * @returns {Object} Résultat du combat
 */
export function attackMonster(gameState, monster) {
    if (!gameState.equippedWeapon) {
        return { success: false, message: 'Vous devez équiper une arme pour combattre !' };
    }

    const damage = calculatePlayerDamage(gameState);
    monster.hp = (monster.hp || CONFIG.COMBAT.MONSTER_HP[monster.type]) - damage;
    
    if (monster.hp <= 0) {
        // Monstre tué
        const index = gameState.monsters.findIndex(m => m.x === monster.x && m.y === monster.y);
        if (index !== -1) {
            gameState.monsters.splice(index, 1);
            const reward = CONFIG.COMBAT.MONSTER_REWARD[monster.type] || 10;
            gameState.coins += reward;
            return { 
                success: true, 
                killed: true, 
                message: `Monstre tué ! +${reward} pièces`,
                reward: reward
            };
        }
    }
    
    return { 
        success: true, 
        killed: false, 
        message: `Dégâts infligés: ${damage} (HP restant: ${monster.hp})`,
        damage: damage
    };
}

/**
 * Le monstre attaque le joueur
 * @param {Object} gameState - État du jeu
 * @param {Object} monster - Monstre attaquant
 * @returns {Object} Résultat de l'attaque
 */
export function monsterAttack(gameState, monster) {
    const damage = calculateDamageReceived(gameState, monster);
    gameState.playerHP = Math.max(0, gameState.playerHP - damage);
    
    return {
        damage: damage,
        isDead: gameState.playerHP <= 0
    };
}
