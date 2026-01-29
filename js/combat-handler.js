/**
 * Module de gestion des handlers de combat
 * Gère les actions de combat (attaque, défense, fuite)
 */

import {
    getCombatState,
    playerAttack,
    playerDefend,
    playerFlee,
    monsterTurn,
    isCombatFinished,
    resetCombat
} from './combat-system.js';
import { showMessage, hideCombatInterface, updateCombatDisplay } from './ui.js';

/**
 * Gère l'attaque dans le combat
 * @param {Object} gameState - État du jeu
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 */
export function handleCombatAttack(gameState, refreshDisplay) {
    const result = playerAttack(gameState);
    updateCombatDisplay(gameState, getCombatState().monster);

    if (result.monsterWillAttack) {
        setTimeout(() => {
            const monsterResult = monsterTurn(gameState);
            updateCombatDisplay(gameState, getCombatState().monster);
            
            if (monsterResult.isDead) {
                showMessage('💀 Vous êtes mort !');
                setTimeout(() => {
                    endCombat(gameState, refreshDisplay);
                }, 2000);
            }
        }, 1000);
    }

    if (isCombatFinished()) {
        setTimeout(() => {
            endCombat(gameState, refreshDisplay);
        }, 1000);
    }
}

/**
 * Gère la défense dans le combat
 * @param {Object} gameState - État du jeu
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 */
export function handleCombatDefend(gameState, refreshDisplay) {
    const result = playerDefend(gameState);
    updateCombatDisplay(gameState, getCombatState().monster);

    if (result.monsterWillAttack) {
        setTimeout(() => {
            const monsterResult = monsterTurn(gameState);
            updateCombatDisplay(gameState, getCombatState().monster);
            
            if (monsterResult.isDead) {
                showMessage('💀 Vous êtes mort !');
                setTimeout(() => {
                    endCombat(gameState, refreshDisplay);
                }, 2000);
            }
        }, 1000);
    }
}

/**
 * Gère la fuite dans le combat
 * @param {Object} gameState - État du jeu
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 */
export function handleCombatFlee(gameState, refreshDisplay) {
    const result = playerFlee(gameState);
    const combatState = getCombatState();
    
    // Si la fuite a réussi, le combat est déjà terminé (resetCombat appelé)
    if (result.success) {
        showMessage('🏃 Vous avez fui le combat !');
        endCombat(gameState, refreshDisplay);
        return;
    }
    
    // La fuite a échoué, mettre à jour l'affichage et laisser le monstre attaquer
    if (combatState) {
        updateCombatDisplay(gameState, combatState.monster);
    }
    showMessage(result.message);
    
    setTimeout(() => {
        const currentCombatState = getCombatState();
        if (!currentCombatState) {
            return; // Le combat a été terminé entre-temps
        }
        
        const monsterResult = monsterTurn(gameState);
        updateCombatDisplay(gameState, currentCombatState.monster);
        
        if (monsterResult.isDead) {
            showMessage('💀 Vous êtes mort !');
            setTimeout(() => {
                endCombat(gameState, refreshDisplay);
            }, 2000);
        }
    }, 1000);
}

/**
 * Termine le combat
 * @param {Object} gameState - État du jeu
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 */
export function endCombat(gameState, refreshDisplay) {
    const combatState = getCombatState();
    
    if (combatState) {
        // Vérifier si le joueur est mort
        if (gameState.playerHP <= 0) {
            showMessage('💀 Vous êtes mort !');
            // Le game over sera déclenché par refreshDisplay
            return { reset: true, gameOver: true };
        } else if (combatState.monster.hp <= 0) {
            // Monstre tué - le retirer de la carte
            const monsterIndex = gameState.monsters.findIndex(
                m => m.x === combatState.monster.x && m.y === combatState.monster.y
            );
            if (monsterIndex !== -1) {
                gameState.monsters.splice(monsterIndex, 1);
            }
            
            // Récompense en pièces
            const reward = combatState.monster.reward || 10;
            gameState.coins += reward;
            gameState.totalCoinsGenerated += reward;
            showMessage(`💰 Vous avez gagné ${reward} pièces !`);
        }
    }

    resetCombat();
    hideCombatInterface();
    refreshDisplay();
    
    return { reset: false };
}
