/**
 * Module de gestion des habitants
 * Gère le recrutement, l'affichage, le renommage et la suppression des habitants
 */

import { isAtGulag } from './player.js';
import { CONFIG } from './config.js';
import { showMessage, getDOMElement, updateDisplay, closeInventory } from './ui.js';
import { getRandomName } from './names.js';

/**
 * Recrute un habitant au goulag
 * @param {Object} gameState - État du jeu
 * @returns {Promise<Object>} Résultat du recrutement
 */
export async function recruitVillager(gameState) {
    if (!isAtGulag(gameState)) {
        return { success: false, message: '🏛️ Vous devez être au goulag pour recruter !' };
    }

    // Vérifier si on a assez de nourriture
    const foodCost = CONFIG.RECRUITMENT.FOOD_COST;
    if ((gameState.food || 0) < foodCost) {
        return { success: false, message: `🍎 Pas assez de nourriture ! Il faut ${foodCost} nourritures pour recruter.` };
    }

    // Initialiser villagers si nécessaire
    if (!Array.isArray(gameState.villagers)) {
        gameState.villagers = [];
    }

    // Déduire la nourriture
    gameState.food = (gameState.food || 0) - foodCost;

    // Générer un prénom aléatoire
    const randomName = await getRandomName();
    
    // Initialiser les compétences : Miner et Cueillir commencent à 1
    const skills = {
        miner: 1,
        cueillir: 1
    };
    
    // Distribuer aléatoirement un point supplémentaire dans l'une des deux compétences
    const randomSkill = Math.random() < 0.5 ? 'miner' : 'cueillir';
    skills[randomSkill] += 1;
    
    gameState.villagers.push({ 
        id: Date.now(), 
        name: randomName,
        skills: skills
    });
    
    return {
        success: true,
        message: `👥 ${randomName} recruté pour ${foodCost} nourritures !`
    };
}

/**
 * Affiche le panneau de gestion des habitants
 * @param {Object} gameState - État du jeu
 */
export function showVillagersPanel(gameState) {
    const panel = getDOMElement('villagersFullscreen');
    const leftPanel = document.querySelector('.left-panel');
    const rightPanel = document.querySelector('.right-panel');
    if (panel) {
        // Fermer l'inventaire s'il est ouvert
        closeInventory();
        
        panel.style.display = 'flex';
        if (leftPanel) {
            leftPanel.style.display = 'none';
        }
        if (rightPanel) {
            rightPanel.style.display = 'none';
        }
        updateVillagersList(gameState);
    }
}

/**
 * Cache le panneau de gestion des habitants
 */
export function hideVillagersPanel() {
    const panel = getDOMElement('villagersFullscreen');
    const leftPanel = document.querySelector('.left-panel');
    const rightPanel = document.querySelector('.right-panel');
    if (panel) {
        panel.style.display = 'none';
    }
    if (leftPanel) {
        leftPanel.style.display = 'flex';
    }
    if (rightPanel) {
        rightPanel.style.display = 'block';
    }
}

/**
 * Met à jour la liste des habitants dans le panneau
 * @param {Object} gameState - État du jeu
 */
export function updateVillagersList(gameState) {
    const villagersList = getDOMElement('villagersList');
    if (!villagersList) return;

    const villagers = Array.isArray(gameState.villagers) ? gameState.villagers : [];
    const mineWorkers = Array.isArray(gameState.mineWorkers) ? gameState.mineWorkers : [];

    if (villagers.length === 0) {
        villagersList.innerHTML = '<div style="text-align: center; color: #0a0; padding: 20px;">Aucun habitant recruté</div>';
        return;
    }

    villagersList.innerHTML = villagers.map((villager) => {
        // Vérifier si ce villageois travaille à la mine ou sur l'arbre
        const isMiner = mineWorkers.some(worker => worker.villagerId === villager.id);
        const treeWorkers = Array.isArray(gameState.treeWorkers) ? gameState.treeWorkers : [];
        const isTreeWorker = treeWorkers.some(worker => worker.villagerId === villager.id);
        
        let workIndicator = '';
        if (isMiner) {
            workIndicator = '<span style="color: #0f0; margin-left: 10px;">⛏️ Travaille à la mine</span>';
        } else if (isTreeWorker) {
            workIndicator = '<span style="color: #0f0; margin-left: 10px;">🌳 Travaille sur l\'arbre fruitier</span>';
        }
        
        // Récupérer les compétences (avec valeurs par défaut pour compatibilité)
        const skills = villager.skills || { miner: 1, cueillir: 1 };
        const minerSkill = skills.miner || 1;
        const cueillirSkill = skills.cueillir || 1;
        
        return `
        <div class="villager-item" id="villagerItem${villager.id}">
            <div class="villager-name-container">
                <input type="text" class="villager-name-input" id="villagerNameInput${villager.id}" value="${villager.name}" style="display: none;">
                <div class="villager-name" id="villagerName${villager.id}">${villager.name}${workIndicator}</div>
            </div>
            <div class="villager-skills" style="color: #0a0; margin: 10px 0; padding-right: 15px;">
                <span>⛏️ Miner: ${minerSkill}</span>
                <span style="margin-left: 15px;">🌿 Cueillir: ${cueillirSkill}</span>
            </div>
            <div class="villager-actions">
                <button class="villager-btn rename-btn" data-villager-id="${villager.id}">✏️ Renommer</button>
                <button class="villager-btn save-btn" data-villager-id="${villager.id}" style="display: none;">💾 Sauvegarder</button>
                <button class="villager-btn cancel-btn" data-villager-id="${villager.id}" style="display: none;">✕ Annuler</button>
                <button class="villager-btn delete-btn" data-villager-id="${villager.id}">🗑️ Tuer</button>
            </div>
        </div>
    `;
    }).join('');

    // Ajouter les gestionnaires d'événements pour les boutons
    villagers.forEach(villager => {
        const renameBtn = document.querySelector(`.rename-btn[data-villager-id="${villager.id}"]`);
        if (renameBtn) {
            renameBtn.addEventListener('click', () => {
                startRenameVillager(villager.id);
            });
        }

        const saveBtn = document.querySelector(`.save-btn[data-villager-id="${villager.id}"]`);
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                saveRenameVillager(gameState, villager.id);
            });
        }

        const cancelBtn = document.querySelector(`.cancel-btn[data-villager-id="${villager.id}"]`);
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                cancelRenameVillager(gameState, villager.id);
            });
        }

        const deleteBtn = document.querySelector(`.delete-btn[data-villager-id="${villager.id}"]`);
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                deleteVillager(gameState, villager.id);
            });
        }

        // Permettre la validation avec Enter
        const nameInput = document.getElementById(`villagerNameInput${villager.id}`);
        if (nameInput) {
            nameInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    saveRenameVillager(gameState, villager.id);
                } else if (e.key === 'Escape') {
                    cancelRenameVillager(gameState, villager.id);
                }
            });
        }
    });
}

/**
 * Démarre le renommage d'un habitant (affiche le champ de saisie)
 * @param {number} villagerId - ID de l'habitant
 */
function startRenameVillager(villagerId) {
    const nameDisplay = document.getElementById(`villagerName${villagerId}`);
    const nameInput = document.getElementById(`villagerNameInput${villagerId}`);
    const renameBtn = document.querySelector(`.rename-btn[data-villager-id="${villagerId}"]`);
    const saveBtn = document.querySelector(`.save-btn[data-villager-id="${villagerId}"]`);
    const cancelBtn = document.querySelector(`.cancel-btn[data-villager-id="${villagerId}"]`);
    const deleteBtn = document.querySelector(`.delete-btn[data-villager-id="${villagerId}"]`);

    if (nameDisplay && nameInput && renameBtn && saveBtn && cancelBtn && deleteBtn) {
        nameDisplay.style.display = 'none';
        nameInput.style.display = 'block';
        nameInput.focus();
        nameInput.select();
        renameBtn.style.display = 'none';
        deleteBtn.style.display = 'none';
        saveBtn.style.display = 'inline-block';
        cancelBtn.style.display = 'inline-block';
    }
}

/**
 * Sauvegarde le nouveau nom d'un habitant
 * @param {Object} gameState - État du jeu
 * @param {number} villagerId - ID de l'habitant
 */
function saveRenameVillager(gameState, villagerId) {
    const villager = gameState.villagers.find(v => v.id === villagerId);
    if (!villager) return;

    const nameInput = document.getElementById(`villagerNameInput${villagerId}`);
    if (!nameInput) return;

    const newName = nameInput.value.trim();
    if (newName) {
        villager.name = newName;
        updateVillagersList(gameState);
        updateDisplay(gameState);
        showMessage(`👥 ${villager.name} renommé !`);
    } else {
        // Si le nom est vide, annuler le renommage
        cancelRenameVillager(gameState, villagerId);
    }
}

/**
 * Annule le renommage d'un habitant
 * @param {Object} gameState - État du jeu
 * @param {number} villagerId - ID de l'habitant
 */
function cancelRenameVillager(gameState, villagerId) {
    const villager = gameState.villagers.find(v => v.id === villagerId);
    if (!villager) return;

    const nameDisplay = document.getElementById(`villagerName${villagerId}`);
    const nameInput = document.getElementById(`villagerNameInput${villagerId}`);
    const renameBtn = document.querySelector(`.rename-btn[data-villager-id="${villagerId}"]`);
    const saveBtn = document.querySelector(`.save-btn[data-villager-id="${villagerId}"]`);
    const cancelBtn = document.querySelector(`.cancel-btn[data-villager-id="${villagerId}"]`);
    const deleteBtn = document.querySelector(`.delete-btn[data-villager-id="${villagerId}"]`);

    if (nameDisplay && nameInput && renameBtn && saveBtn && cancelBtn && deleteBtn) {
        nameInput.value = villager.name; // Restaurer la valeur originale
        nameDisplay.style.display = 'block';
        nameInput.style.display = 'none';
        renameBtn.style.display = 'inline-block';
        deleteBtn.style.display = 'inline-block';
        saveBtn.style.display = 'none';
        cancelBtn.style.display = 'none';
    }
}

/**
 * Supprime un habitant
 * @param {Object} gameState - État du jeu
 * @param {number} villagerId - ID de l'habitant
 */
export function deleteVillager(gameState, villagerId) {
    const villager = gameState.villagers.find(v => v.id === villagerId);
    if (!villager) return;

    const index = gameState.villagers.findIndex(v => v.id === villagerId);
    if (index !== -1) {
        gameState.villagers.splice(index, 1);
        updateVillagersList(gameState);
        updateDisplay(gameState);
        showMessage(`👥 ${villager.name} supprimé.`);
    }
}
