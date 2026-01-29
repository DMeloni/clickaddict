/**
 * Module de gestion des actions du joueur
 * Gère les clics, les achats et l'équipement
 */

import { isAtWell, isAtHospital, isAtTimeRoom } from './player.js';
import { buySword, buyShield, buySerpe, buyPickaxe, buyBottle, buyTorch, buyGPS } from './shop.js';
import { equipWeapon, equipShield, equipBottle, equipTorch, equipGPS } from './inventory.js';
import { showMessage, getDOMElement, createParticle } from './ui.js';
import { CONFIG } from './config.js';

/**
 * Gère le clic pour pêcher au puits
 * @param {Object} gameState - État du jeu
 * @param {Function} setIsFishingCooldown - Fonction pour définir le cooldown
 * @param {Function} isFishingCooldown - Fonction pour vérifier le cooldown
 * @param {Function} handlePlayerClick - Fonction pour gérer le clic du joueur
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 */
export function handleClick(gameState, setIsFishingCooldown, isFishingCooldown, handlePlayerClick, refreshDisplay) {
    // Le bouton ne fonctionne que si le joueur est au puits
    if (!isAtWell(gameState)) {
        showMessage('🪣 Vous devez être au puits pour pêcher !');
        return;
    }

    // Vérifier s'il reste des pièces dans le puits
    if (gameState.wellCoinsRemaining <= 0) {
        showMessage('🪣 Le puits est épuisé !');
        return;
    }

    // Vérifier le cooldown
    if (isFishingCooldown()) {
        return;
    }

    // Activer le cooldown
    setIsFishingCooldown(true);
    const clickBtn = getDOMElement('clickBtn');
    const cooldownBar = document.getElementById('cooldownBar');
    
    if (clickBtn) {
        clickBtn.disabled = true;
        clickBtn.classList.add('cooldown-active');
        
        // Réinitialiser l'animation
        if (cooldownBar) {
            cooldownBar.style.width = '0%';
            // Forcer le reflow pour réinitialiser l'animation
            void cooldownBar.offsetWidth;
            cooldownBar.style.width = '100%';
        }
    }

    // Pêcher une pièce
    const coinsEarned = handlePlayerClick(gameState);
    gameState.wellCoinsRemaining -= coinsEarned;
    
    if (gameState.wellCoinsRemaining < 0) {
        gameState.wellCoinsRemaining = 0;
    }
    
    if (clickBtn) {
        createParticle(clickBtn, `+${coinsEarned} 🪙`);
    }
    refreshDisplay();

    // Réactiver le bouton après 1 seconde
    setTimeout(() => {
        setIsFishingCooldown(false);
        if (clickBtn) {
            clickBtn.disabled = false;
            clickBtn.classList.remove('cooldown-active');
            if (cooldownBar) {
                cooldownBar.style.width = '0%';
            }
        }
    }, 1000);
}

/**
 * Gère l'achat d'une épée
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function handleBuySword(gameState) {
    const result = buySword(gameState);
    return result;
}

/**
 * Gère l'achat d'un bouclier
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function handleBuyShield(gameState) {
    const result = buyShield(gameState);
    return result;
}

/**
 * Gère l'achat d'une serpe
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function handleBuySerpe(gameState) {
    const result = buySerpe(gameState);
    return result;
}

/**
 * Gère l'achat d'une pioche
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function handleBuyPickaxe(gameState) {
    const result = buyPickaxe(gameState);
    return result;
}

/**
 * Gère l'achat d'une bouteille d'oxygène
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function handleBuyBottle(gameState) {
    const result = buyBottle(gameState);
    return result;
}

/**
 * Gère l'équipement d'une bouteille
 * @param {Object} gameState - État du jeu
 * @param {string} bottle - Type de bouteille
 * @returns {Object} Résultat de l'équipement
 */
export function handleEquipBottle(gameState, bottle) {
    const result = equipBottle(gameState, bottle);
    return result;
}

/**
 * Gère le retrait d'une bouteille
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat du retrait
 */
export function handleUnequipBottle(gameState) {
    const result = equipBottle(gameState, null);
    return result;
}

/**
 * Gère l'équipement d'une arme
 * @param {Object} gameState - État du jeu
 * @param {string} weapon - Type d'arme
 * @returns {Object} Résultat de l'équipement
 */
export function handleEquipWeapon(gameState, weapon) {
    const result = equipWeapon(gameState, weapon);
    return result;
}

/**
 * Gère le retrait d'une arme
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat du retrait
 */
export function handleUnequipWeapon(gameState) {
    gameState.equippedWeapon = null;
    return { success: true, message: 'Arme retirée.' };
}

/**
 * Gère l'équipement d'un bouclier
 * @param {Object} gameState - État du jeu
 * @param {string} shield - Type de bouclier
 * @returns {Object} Résultat de l'équipement
 */
export function handleEquipShield(gameState, shield) {
    const result = equipShield(gameState, shield);
    return result;
}

/**
 * Gère le retrait d'un bouclier
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat du retrait
 */
export function handleUnequipShield(gameState) {
    gameState.equippedShield = null;
    return { success: true, message: 'Bouclier retiré.' };
}

/**
 * Gère l'achat d'une lampe torche
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function handleBuyTorch(gameState) {
    const result = buyTorch(gameState);
    return result;
}

/**
 * Gère l'équipement d'une lampe torche
 * @param {Object} gameState - État du jeu
 * @param {string} torch - Type de lampe torche
 * @returns {Object} Résultat de l'équipement
 */
export function handleEquipTorch(gameState, torch) {
    const result = equipTorch(gameState, torch);
    return result;
}

/**
 * Gère le retrait d'une lampe torche
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat du retrait
 */
export function handleUnequipTorch(gameState) {
    const result = equipTorch(gameState, null);
    return result;
}

/**
 * Gère l'achat d'un GPS
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'achat
 */
export function handleBuyGPS(gameState) {
    const result = buyGPS(gameState);
    return result;
}

/**
 * Gère l'équipement d'un GPS
 * @param {Object} gameState - État du jeu
 * @param {string} gps - Type de GPS
 * @returns {Object} Résultat de l'équipement
 */
export function handleEquipGPS(gameState, gps) {
    const result = equipGPS(gameState, gps);
    return result;
}

/**
 * Gère le retrait d'un GPS
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat du retrait
 */
export function handleUnequipGPS(gameState) {
    const result = equipGPS(gameState, null);
    return result;
}

/**
 * Gère la guérison à l'hôpital
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de la guérison
 */
export function handleHeal(gameState) {
    if (!isAtHospital(gameState)) {
        return { success: false, message: 'Vous devez être à l\'hôpital pour vous faire soigner !' };
    }

    if (gameState.coins < CONFIG.PLAYER.HEAL_COST) {
        return { success: false, message: 'Pièces insuffisantes ! Il faut 10 pièces pour se faire soigner.' };
    }

    // Vérifier si le joueur a besoin de soins
    if (gameState.playerHP >= gameState.playerMaxHP) {
        return { success: false, message: 'Vous êtes déjà en pleine santé !' };
    }

    // Déduire le coût
    gameState.coins -= CONFIG.PLAYER.HEAL_COST;

    // Restaurer la santé (maximum jusqu'à playerMaxHP)
    const healthToRestore = Math.min(CONFIG.PLAYER.HEAL_AMOUNT, gameState.playerMaxHP - gameState.playerHP);
    gameState.playerHP = Math.min(gameState.playerMaxHP, gameState.playerHP + CONFIG.PLAYER.HEAL_AMOUNT);

    return { 
        success: true, 
        message: `❤️ Vous avez été soigné ! +${healthToRestore} HP (${gameState.playerHP} / ${gameState.playerMaxHP})` 
    };
}

/**
 * Gère le clic pour respirer dans la salle du temps
 * @param {Object} gameState - État du jeu
 * @param {Function} setIsBreathingCooldown - Fonction pour définir le cooldown
 * @param {Function} isBreathingCooldown - Fonction pour vérifier le cooldown
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage (doit aussi ajouter 1 seconde au timer)
 */
export function handleBreathe(gameState, setIsBreathingCooldown, isBreathingCooldown, refreshDisplay) {
    if (!isAtTimeRoom(gameState)) {
        showMessage('⏰ Vous devez être dans la salle du temps pour respirer !');
        return;
    }

    // Vérifier le cooldown
    if (isBreathingCooldown()) {
        return;
    }

    // Activer le cooldown
    setIsBreathingCooldown(true);
    const breatheBtn = getDOMElement('breatheBtn');
    const cooldownBar = document.getElementById('breatheCooldownBar');
    
    if (breatheBtn) {
        breatheBtn.disabled = true;
        breatheBtn.classList.add('cooldown-active');
        
        // Réinitialiser l'animation
        if (cooldownBar) {
            cooldownBar.style.width = '0%';
            // Forcer le reflow pour réinitialiser l'animation
            void cooldownBar.offsetWidth;
            cooldownBar.style.width = '100%';
        }
    }

    // refreshDisplay doit ajouter 1 seconde au timer (fait dans game.js)
    if (breatheBtn) {
        createParticle(breatheBtn, '+1 🫁');
    }
    refreshDisplay();

    // Réactiver le bouton après 1 seconde
    setTimeout(() => {
        setIsBreathingCooldown(false);
        if (breatheBtn) {
            breatheBtn.disabled = false;
            breatheBtn.classList.remove('cooldown-active');
            if (cooldownBar) {
                cooldownBar.style.width = '0%';
            }
        }
    }, 1000);
}
