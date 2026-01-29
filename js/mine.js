/**
 * Module de gestion de la mine
 * Gère la pioche manuelle, l'embauche de mineurs et la génération automatique
 */

import { isAtMine, getCurrentMine } from './player.js';
import { showMessage, getDOMElement, createParticle, animateCoinsDisplay } from './ui.js';
import { hasTool } from './inventory.js';

/**
 * Gère le clic pour piocher manuellement à la mine
 * @param {Object} gameState - État du jeu
 * @param {Function} setIsMiningCooldown - Fonction pour définir le cooldown
 * @param {Function} isMiningCooldown - Fonction pour vérifier le cooldown
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 */
export function handleMineClick(gameState, setIsMiningCooldown, isMiningCooldown, refreshDisplay) {
    if (!isAtMine(gameState)) {
        showMessage('⛏️ Vous devez être au gisement pour piocher !');
        return;
    }

    // Vérifier que le joueur possède une pioche
    if (!hasTool(gameState, 'pickaxe')) {
        showMessage('⛏️ Vous devez posséder une pioche pour miner !');
        return;
    }

    // Déterminer quelle mine est utilisée
    const currentMine = getCurrentMine(gameState);
    if (!currentMine) {
        showMessage('⛏️ Vous devez être au gisement pour piocher !');
        return;
    }

    // Obtenir les propriétés de la mine actuelle
    const coinsRemaining = gameState[`${currentMine}CoinsRemaining`] || 0;
    
    // Vérifier s'il reste des pièces dans le gisement
    if (coinsRemaining <= 0) {
        showMessage('⛏️ Le gisement est épuisé !');
        return;
    }

    // Vérifier le cooldown de pioche
    if (isMiningCooldown()) {
        return;
    }

    // Activer le cooldown
    setIsMiningCooldown(true);
    const mineBtn = getDOMElement('mineBtn');
    const cooldownBar = document.getElementById('mineCooldownBar');
    
    if (mineBtn) {
        mineBtn.disabled = true;
        mineBtn.classList.add('cooldown-active');
        
        // Réinitialiser l'animation
        if (cooldownBar) {
            cooldownBar.style.width = '0%';
            // Forcer le reflow pour réinitialiser l'animation
            void cooldownBar.offsetWidth;
            cooldownBar.style.width = '100%';
        }
    }

    // Piocher une pièce
    gameState.coins += 1;
    gameState[`${currentMine}CoinsRemaining`] = coinsRemaining - 1;
    gameState.totalClicks += 1;

    if (mineBtn) {
        createParticle(mineBtn, '+1 🪙');
    }
    refreshDisplay();

    // Réactiver le bouton après 1 seconde
    setTimeout(() => {
        setIsMiningCooldown(false);
        if (mineBtn) {
            mineBtn.disabled = false;
            mineBtn.classList.remove('cooldown-active');
            if (cooldownBar) {
                cooldownBar.style.width = '0%';
            }
        }
    }, 1000);
}

/**
 * Embauche un habitant pour travailler à la mine
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'embauche
 */
export function hireMiner(gameState) {
    if (!isAtMine(gameState)) {
        return { success: false, message: '⛏️ Vous devez être à la mine pour embaucher !' };
    }

    // Déterminer quelle mine est utilisée
    const currentMine = getCurrentMine(gameState);
    if (!currentMine) {
        return { success: false, message: '⛏️ Vous devez être à la mine pour embaucher !' };
    }

    // Initialiser les tableaux si nécessaire
    if (!Array.isArray(gameState.villagers)) {
        gameState.villagers = [];
    }
    const workersKey = `${currentMine}Workers`;
    if (!Array.isArray(gameState[workersKey])) {
        gameState[workersKey] = [];
    }

    // Trouver un habitant disponible (qui ne travaille pas déjà à une mine, sur un arbre ou à la forge)
    const availableVillager = gameState.villagers.find(v => {
        const isMiner = gameState.mineWorkers?.some(worker => worker.villagerId === v.id) ||
                       gameState.mine2Workers?.some(worker => worker.villagerId === v.id) ||
                       gameState.mine3Workers?.some(worker => worker.villagerId === v.id);
        const isTreeWorker = gameState.treeWorkers?.some(worker => worker.villagerId === v.id) ||
                             gameState.tree2Workers?.some(worker => worker.villagerId === v.id) ||
                             gameState.tree3Workers?.some(worker => worker.villagerId === v.id) ||
                             gameState.tree4Workers?.some(worker => worker.villagerId === v.id) ||
                             gameState.tree5Workers?.some(worker => worker.villagerId === v.id);
        const isForgeWorker = gameState.forgeWorker === v.id;
        return !isMiner && !isTreeWorker && !isForgeWorker;
    });

    if (!availableVillager) {
        return { success: false, message: '👥 Aucun habitant disponible pour travailler !' };
    }

    // Récupérer la compétence Miner du villageois
    const skills = availableVillager.skills || { miner: 1, cueillir: 1 };
    const minerSkill = skills.miner || 1;

    // Ajouter l'habitant comme mineur
    const miner = {
        villagerId: availableVillager.id,
        villagerName: availableVillager.name,
        lastGeneration: Date.now(),
        interval: 10000, // 10 secondes
        production: minerSkill // Production = niveau de compétence
    };

    gameState[workersKey].push(miner);
    
    return {
        success: true,
        message: `⛏️ ${availableVillager.name} embauché à la mine !`
    };
}

/**
 * Met à jour les mineurs d'une mine spécifique
 * @param {Object} gameState - État du jeu
 * @param {string} mineKey - Clé de la mine ('mine', 'mine2', 'mine3')
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 * @returns {boolean} true si des pièces ont été générées
 */
function updateMineWorkersForMine(gameState, mineKey, refreshDisplay) {
    const workersKey = `${mineKey}Workers`;
    const coinsKey = `${mineKey}CoinsRemaining`;
    
    if (!Array.isArray(gameState[workersKey])) {
        return false;
    }

    const now = Date.now();
    const workersToRemove = [];
    let coinsGenerated = false;

    gameState[workersKey].forEach((worker) => {
        if (now - worker.lastGeneration >= worker.interval) {
            // Vérifier qu'il reste des ressources
            const coinsRemaining = gameState[coinsKey] || 0;
            if (coinsRemaining > 0) {
                // Générer des pièces
                gameState.coins += worker.production;
                gameState.totalCoinsGenerated += worker.production;
                gameState[coinsKey] = coinsRemaining - worker.production;
                worker.lastGeneration = now;
                coinsGenerated = true;

                // Si la mine est épuisée, retirer tous les mineurs
                if (gameState[coinsKey] <= 0) {
                    gameState[coinsKey] = 0;
                    showMessage(`⛏️ La mine ${mineKey} est épuisée ! Tous les mineurs sont renvoyés.`);
                    workersToRemove.push(...gameState[workersKey]);
                }
            } else {
                // La mine est épuisée, retirer ce mineur
                workersToRemove.push(worker);
            }
        }
    });

    // Retirer les mineurs si nécessaire
    workersToRemove.forEach(worker => {
        const index = gameState[workersKey].findIndex(w => w.villagerId === worker.villagerId);
        if (index !== -1) {
            gameState[workersKey].splice(index, 1);
        }
    });

    return coinsGenerated;
}

/**
 * Met à jour les mineurs et génère les pièces
 * @param {Object} gameState - État du jeu
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 * @returns {boolean} true si des pièces ont été générées
 */
export function updateMineWorkers(gameState, refreshDisplay) {
    let coinsGenerated = false;
    
    // Mettre à jour toutes les mines
    coinsGenerated = updateMineWorkersForMine(gameState, 'mine', refreshDisplay) || coinsGenerated;
    if (gameState.mine2Pos) {
        coinsGenerated = updateMineWorkersForMine(gameState, 'mine2', refreshDisplay) || coinsGenerated;
    }
    if (gameState.mine3Pos) {
        coinsGenerated = updateMineWorkersForMine(gameState, 'mine3', refreshDisplay) || coinsGenerated;
    }

    if (coinsGenerated) {
        refreshDisplay();
        animateCoinsDisplay();
    }

    return coinsGenerated;
}

/**
 * Vire un mineur de la mine
 * @param {Object} gameState - État du jeu
 * @param {number} villagerId - ID du villageois à virer
 * @returns {Object} Résultat du renvoi
 */
export function fireMiner(gameState, villagerId) {
    if (!Array.isArray(gameState.mineWorkers)) {
        return { success: false, message: 'Aucun mineur à virer.' };
    }

    const workerIndex = gameState.mineWorkers.findIndex(w => w.villagerId === villagerId);
    if (workerIndex === -1) {
        return { success: false, message: 'Mineur introuvable.' };
    }

    const worker = gameState.mineWorkers[workerIndex];
    const villager = gameState.villagers.find(v => v.id === villagerId);
    const workerName = villager ? villager.name : worker.villagerName || 'Inconnu';

    gameState.mineWorkers.splice(workerIndex, 1);
    
    return {
        success: true,
        message: `⛏️ ${workerName} a été viré de la mine.`
    };
}
