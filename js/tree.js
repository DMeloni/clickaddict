/**
 * Module de gestion de l'arbre fruitier
 * Gère l'embauche de villageois et la génération automatique de nourriture
 */

import { isAtTree, getCurrentTree } from './player.js';
import { CONFIG } from './config.js';
import { showMessage, getDOMElement, updateDisplay, createParticle } from './ui.js';
import { hasTool } from './inventory.js';

/**
 * Gère le clic pour cueillir manuellement sur l'arbre fruitier
 * @param {Object} gameState - État du jeu
 * @param {Function} setIsTreeCooldown - Fonction pour définir le cooldown
 * @param {Function} isTreeCooldown - Fonction pour vérifier le cooldown
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 */
export function handleTreeClick(gameState, setIsTreeCooldown, isTreeCooldown, refreshDisplay) {
    if (!isAtTree(gameState)) {
        showMessage('🌳 Vous devez être à l\'arbre fruitier pour cueillir !');
        return;
    }

    // Vérifier que le joueur possède une serpe
    if (!hasTool(gameState, 'serpe')) {
        showMessage('🌿 Vous devez posséder une serpe pour cueillir !');
        return;
    }

    // Déterminer quel arbre est utilisé
    const currentTree = getCurrentTree(gameState);
    if (!currentTree) {
        showMessage('🌳 Vous devez être à l\'arbre fruitier pour cueillir !');
        return;
    }

    // Obtenir les propriétés de l'arbre actuel
    const foodRemaining = gameState[`${currentTree}FoodRemaining`] || 0;
    
    // Vérifier s'il reste de la nourriture dans l'arbre
    if (foodRemaining <= 0) {
        showMessage('🌳 L\'arbre fruitier est épuisé !');
        return;
    }

    // Vérifier le cooldown
    if (isTreeCooldown()) {
        return;
    }

    // Activer le cooldown
    setIsTreeCooldown(true);
    const treeBtn = getDOMElement('treeBtn');
    const cooldownBar = document.getElementById('treeCooldownBar');
    
    if (treeBtn) {
        treeBtn.disabled = true;
        treeBtn.classList.add('cooldown-active');
        
        // Réinitialiser l'animation
        if (cooldownBar) {
            cooldownBar.style.width = '0%';
            // Forcer le reflow pour réinitialiser l'animation
            void cooldownBar.offsetWidth;
            cooldownBar.style.width = '100%';
        }
    }

    // Cueillir une nourriture
    gameState.food = (gameState.food || 0) + 1;
    gameState[`${currentTree}FoodRemaining`] = foodRemaining - 1;
    gameState.totalClicks += 1;

    if (treeBtn) {
        createParticle(treeBtn, '+1 🍎');
    }
    refreshDisplay();

    // Réactiver le bouton après 1 seconde
    setTimeout(() => {
        setIsTreeCooldown(false);
        if (treeBtn) {
            treeBtn.disabled = false;
            treeBtn.classList.remove('cooldown-active');
            if (cooldownBar) {
                cooldownBar.style.width = '0%';
            }
        }
    }, 1000);
}

/**
 * Embauche un habitant pour travailler sur l'arbre fruitier
 * @param {Object} gameState - État du jeu
 * @returns {Object} Résultat de l'embauche
 */
export function hireTreeWorker(gameState) {
    if (!isAtTree(gameState)) {
        return { success: false, message: '🌳 Vous devez être à l\'arbre fruitier pour embaucher !' };
    }

    // Déterminer quel arbre est utilisé
    const currentTree = getCurrentTree(gameState);
    if (!currentTree) {
        return { success: false, message: '🌳 Vous devez être à l\'arbre fruitier pour embaucher !' };
    }

    // Initialiser les tableaux si nécessaire
    if (!Array.isArray(gameState.villagers)) {
        gameState.villagers = [];
    }
    const workersKey = `${currentTree}Workers`;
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

    // Récupérer la compétence Cueillir du villageois
    const skills = availableVillager.skills || { miner: 1, cueillir: 1 };
    const cueillirSkill = skills.cueillir || 1;

    // Ajouter l'habitant comme travailleur de l'arbre
    const worker = {
        villagerId: availableVillager.id,
        villagerName: availableVillager.name,
        lastGeneration: Date.now(),
        interval: 10000, // 10 secondes
        production: cueillirSkill // Production = niveau de compétence
    };

    gameState[workersKey].push(worker);
    
    return {
        success: true,
        message: `🌳 ${availableVillager.name} embauché sur l'arbre fruitier !`
    };
}

/**
 * Met à jour les travailleurs d'un arbre spécifique
 * @param {Object} gameState - État du jeu
 * @param {string} treeKey - Clé de l'arbre ('tree', 'tree2', 'tree3', 'tree4', 'tree5')
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 * @returns {boolean} true si de la nourriture a été générée
 */
function updateTreeWorkersForTree(gameState, treeKey, refreshDisplay) {
    const workersKey = `${treeKey}Workers`;
    const foodKey = `${treeKey}FoodRemaining`;
    
    if (!Array.isArray(gameState[workersKey])) {
        return false;
    }

    const now = Date.now();
    const workersToRemove = [];
    let foodGenerated = false;

    gameState[workersKey].forEach((worker) => {
        if (now - worker.lastGeneration >= worker.interval) {
            // Vérifier qu'il reste des ressources
            const foodRemaining = gameState[foodKey] || 0;
            if (foodRemaining > 0) {
                // Générer de la nourriture
                gameState.food = (gameState.food || 0) + worker.production;
                gameState[foodKey] = foodRemaining - worker.production;
                worker.lastGeneration = now;
                foodGenerated = true;

                // Si l'arbre est épuisé, retirer tous les travailleurs
                if (gameState[foodKey] <= 0) {
                    gameState[foodKey] = 0;
                    showMessage(`🌳 L'arbre fruitier ${treeKey} est épuisé ! Tous les travailleurs sont renvoyés.`);
                    workersToRemove.push(...gameState[workersKey]);
                }
            } else {
                // L'arbre est épuisé, retirer ce travailleur
                workersToRemove.push(worker);
            }
        }
    });

    // Retirer les travailleurs si nécessaire
    workersToRemove.forEach(worker => {
        const index = gameState[workersKey].findIndex(w => w.villagerId === worker.villagerId);
        if (index !== -1) {
            gameState[workersKey].splice(index, 1);
        }
    });

    return foodGenerated;
}

/**
 * Met à jour les travailleurs de l'arbre et génère la nourriture
 * @param {Object} gameState - État du jeu
 * @param {Function} refreshDisplay - Fonction pour rafraîchir l'affichage
 * @returns {boolean} true si de la nourriture a été générée
 */
export function updateTreeWorkers(gameState, refreshDisplay) {
    let foodGenerated = false;
    
    // Mettre à jour tous les arbres
    foodGenerated = updateTreeWorkersForTree(gameState, 'tree', refreshDisplay) || foodGenerated;
    if (gameState.tree2Pos) {
        foodGenerated = updateTreeWorkersForTree(gameState, 'tree2', refreshDisplay) || foodGenerated;
    }
    if (gameState.tree3Pos) {
        foodGenerated = updateTreeWorkersForTree(gameState, 'tree3', refreshDisplay) || foodGenerated;
    }
    if (gameState.tree4Pos) {
        foodGenerated = updateTreeWorkersForTree(gameState, 'tree4', refreshDisplay) || foodGenerated;
    }
    if (gameState.tree5Pos) {
        foodGenerated = updateTreeWorkersForTree(gameState, 'tree5', refreshDisplay) || foodGenerated;
    }

    if (foodGenerated) {
        refreshDisplay();
    }

    return foodGenerated;
}

/**
 * Vire un travailleur de l'arbre fruitier
 * @param {Object} gameState - État du jeu
 * @param {number} villagerId - ID du villageois à virer
 * @returns {Object} Résultat du renvoi
 */
export function fireTreeWorker(gameState, villagerId) {
    if (!Array.isArray(gameState.treeWorkers)) {
        return { success: false, message: 'Aucun travailleur à virer.' };
    }

    const workerIndex = gameState.treeWorkers.findIndex(w => w.villagerId === villagerId);
    if (workerIndex === -1) {
        return { success: false, message: 'Travailleur introuvable.' };
    }

    const worker = gameState.treeWorkers[workerIndex];
    const villager = gameState.villagers.find(v => v.id === villagerId);
    const workerName = villager ? villager.name : worker.villagerName || 'Inconnu';

    gameState.treeWorkers.splice(workerIndex, 1);
    
    return {
        success: true,
        message: `🌳 ${workerName} a été viré de l'arbre fruitier.`
    };
}
