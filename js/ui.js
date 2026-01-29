/**
 * Module de gestion de l'interface utilisateur
 * Gère toutes les manipulations DOM et l'affichage
 */

import { CONFIG } from './config.js';
import { isNearWeaponMerchant, isNearShop, isAtHospital, isAtWell, isAtMine, isAtTimeRoom, isAtGulag, isAtTree, isAtForge } from './player.js';
import { getCombatState as getCombatStateFromSystem } from './combat-system.js';
import { calculatePlayerDamage } from './combat.js';

// Cache des éléments DOM
let domElements = {};

/**
 * Initialise les références aux éléments DOM
 */
export function initializeDOM() {
    domElements = {
        coins: document.getElementById('coins'),
        clickBtn: document.getElementById('clickBtn'),
        mineBtn: document.getElementById('mineBtn'),
        recruitBtn: document.getElementById('recruitBtn'),
        hireMinerBtn: document.getElementById('hireMinerBtn'),
        hireTreeWorkerBtn: document.getElementById('hireTreeWorkerBtn'),
        mapGrid: document.getElementById('mapGrid'),
        worldMap: document.getElementById('worldMap'),
        combatInterface: document.getElementById('combatInterface'),
        shop: document.getElementById('shop'),
        weaponShop: document.getElementById('weaponShop'),
        hospitalPanel: document.getElementById('hospitalPanel'),
        wellPanel: document.getElementById('wellPanel'),
        timeRoomPanel: document.getElementById('timeRoomPanel'),
        breatheBtn: document.getElementById('breatheBtn'),
        breatheCooldownBar: document.getElementById('breatheCooldownBar'),
        minePanel: document.getElementById('minePanel'),
        treePanel: document.getElementById('treePanel'),
        forgePanel: document.getElementById('forgePanel'),
        forgeWorkerName: document.getElementById('forgeWorkerName'),
        hireForgeWorkerBtn: document.getElementById('hireForgeWorkerBtn'),
        forgeUpgradeSection: document.getElementById('forgeUpgradeSection'),
        forgeWeaponsList: document.getElementById('forgeWeaponsList'),
        shopPanel: document.getElementById('shopPanel'),
        buyTorchBtn: document.getElementById('buyTorch'),
        torchPrice: document.getElementById('torchPrice'),
        buyGpsBtn: document.getElementById('buyGps'),
        gpsPrice: document.getElementById('gpsPrice'),
        gpsDisplay: document.getElementById('gpsDisplay'),
        gpsCoords: document.getElementById('gpsCoords'),
        healBtn: document.getElementById('healBtn'),
        treeFood: document.getElementById('treeFood'),
        treeWorkersList: document.getElementById('treeWorkersList'),
        mineResources: document.getElementById('mineResources'),
        mineWorkersList: document.getElementById('mineWorkersList'),
        gulagPanel: document.getElementById('gulagPanel'),
        villagersCount: document.getElementById('villagersCount'),
        villagersDisplay: document.getElementById('villagersDisplay'),
        villagersFullscreen: document.getElementById('villagersFullscreen'),
        villagersList: document.getElementById('villagersList'),
        statsSection: document.getElementById('statsSection'),
        buySwordBtn: document.getElementById('buySword'),
        buyShieldBtn: document.getElementById('buyShield'),
        buySerpeBtn: document.getElementById('buySerpe'),
        buyPickaxeBtn: document.getElementById('buyPickaxe'),
        buyBottleBtn: document.getElementById('buyBottle'),
        swordPrice: document.getElementById('swordPrice'),
        shieldPrice: document.getElementById('shieldPrice'),
        serpePrice: document.getElementById('serpePrice'),
        pickaxePrice: document.getElementById('pickaxePrice'),
        bottlePrice: document.getElementById('bottlePrice'),
        treeBtn: document.getElementById('treeBtn'),
        weaponsList: document.getElementById('weaponsList'),
        shieldsList: document.getElementById('shieldsList'),
        toolsList: document.getElementById('toolsList'),
        healthText: document.getElementById('healthText'),
        combatEnemyName: document.getElementById('combatEnemyName'),
        combatEnemyHPBar: document.getElementById('combatEnemyHPBar'),
        combatEnemyHPText: document.getElementById('combatEnemyHPText'),
        combatPlayerHPBar: document.getElementById('combatPlayerHPBar'),
        combatPlayerHPText: document.getElementById('combatPlayerHPText'),
        combatLogContent: document.getElementById('combatLogContent'),
        combatAttackBtn: document.getElementById('combatAttackBtn'),
        combatDefendBtn: document.getElementById('combatDefendBtn'),
        combatFleeBtn: document.getElementById('combatFleeBtn'),
        totalClicks: document.getElementById('totalClicks'),
        totalCoins: document.getElementById('totalCoins'),
        message: document.getElementById('message'),
        timerText: document.getElementById('timerText'),
        food: document.getElementById('food'),
        gameOverScreen: document.getElementById('gameOverScreen'),
        finalScore: document.getElementById('finalScore'),
        initialsInput: document.getElementById('initialsInput'),
        submitScoreBtn: document.getElementById('submitScoreBtn'),
        restartBtn: document.getElementById('restartBtn'),
        highScoresContainer: document.getElementById('highScoresContainer'),
        inventoryFullscreen: document.getElementById('inventoryFullscreen'),
        inventoryToggleBtn: document.getElementById('inventoryToggleBtn'),
        mapToggleBtn: document.getElementById('mapToggleBtn'),
        statAttack: document.getElementById('statAttack'),
        statDefense: document.getElementById('statDefense'),
        statHealth: document.getElementById('statHealth'),
        statCoins: document.getElementById('statCoins')
    };
}

/**
 * Récupère un élément DOM
 * @param {string} key - Clé de l'élément
 * @returns {HTMLElement|null}
 */
export function getDOMElement(key) {
    return domElements[key] || null;
}

/**
 * Met à jour l'affichage principal
 * @param {Object} gameState - État du jeu
 */
export function updateDisplay(gameState) {
    // Vérifier si le joueur est mort
    if (gameState.playerHP <= 0 && !gameState.isGameOver) {
        // Déclencher le game over
        if (typeof gameState.endGame === 'function') {
            gameState.endGame();
        }
        return;
    }

    // Mise à jour des pièces
    if (domElements.coins) {
        domElements.coins.textContent = Math.floor(gameState.coins);
    }

    // Mise à jour de la nourriture
    if (domElements.food) {
        domElements.food.textContent = Math.floor(gameState.food || 0);
    }

    // Mise à jour de la barre de vie
    updateHealthBar(gameState);

    // Mise à jour de l'affichage GPS
    if (gameState.equippedGPS === 'gps') {
        if (domElements.gpsDisplay) {
            domElements.gpsDisplay.style.display = 'flex';
        }
        if (domElements.gpsCoords) {
            domElements.gpsCoords.textContent = `X: ${gameState.playerPos.x}, Y: ${gameState.playerPos.y}`;
        }
    } else {
        if (domElements.gpsDisplay) {
            domElements.gpsDisplay.style.display = 'none';
        }
    }

    // Mise à jour du nombre d'habitants
    const villagersArray = Array.isArray(gameState.villagers) ? gameState.villagers : [];
    const villagersCount = villagersArray.length;
    
    // Essayer d'abord avec domElements
    if (domElements.villagersCount) {
        domElements.villagersCount.textContent = String(villagersCount);
    }
    
    // Toujours essayer aussi directement avec getElementById pour être sûr
    const villagersCountEl = document.getElementById('villagersCount');
    if (villagersCountEl) {
        villagersCountEl.textContent = String(villagersCount);
    }

    // Mise à jour des statistiques
    if (domElements.totalClicks) {
        domElements.totalClicks.textContent = gameState.totalClicks;
    }
    if (domElements.totalCoins) {
        domElements.totalCoins.textContent = Math.floor(gameState.totalCoinsGenerated);
    }
    // Mise à jour des boutons d'achat
    updateBuyButtons(gameState);

    // Mise à jour de l'inventaire
    updateInventory(gameState);
}

/**
 * Met à jour l'état des boutons d'achat
 * @param {Object} gameState - État du jeu
 */
function updateBuyButtons(gameState) {
    if (domElements.buySwordBtn) {
        domElements.buySwordBtn.disabled = 
            gameState.coins < CONFIG.WEAPONS.SWORD_PRICE || !isNearWeaponMerchant(gameState);
    }

    if (domElements.buyShieldBtn) {
        domElements.buyShieldBtn.disabled = 
            gameState.coins < CONFIG.WEAPONS.SHIELD_PRICE || !isNearWeaponMerchant(gameState);
    }

    if (domElements.buySerpeBtn) {
        domElements.buySerpeBtn.disabled = 
            gameState.coins < CONFIG.WEAPONS.SERPE_PRICE || !isNearShop(gameState);
    }

    if (domElements.buyPickaxeBtn) {
        domElements.buyPickaxeBtn.disabled = 
            gameState.coins < CONFIG.WEAPONS.PICKAXE_PRICE || !isNearShop(gameState);
    }

    if (domElements.buyBottleBtn) {
        domElements.buyBottleBtn.disabled = 
            gameState.coins < CONFIG.WEAPONS.BOTTLE_PRICE || !isNearWeaponMerchant(gameState);
    }

    if (domElements.buyTorchBtn) {
        domElements.buyTorchBtn.disabled = 
            gameState.coins < CONFIG.WEAPONS.TORCH_PRICE || !isNearShop(gameState);
    }

    if (domElements.buyGpsBtn) {
        domElements.buyGpsBtn.disabled = 
            gameState.coins < CONFIG.WEAPONS.GPS_PRICE || !isNearShop(gameState);
    }

    // Bouton de guérison à l'hôpital
    if (domElements.healBtn) {
        const atHospital = isAtHospital(gameState);
        const hasEnoughCoins = gameState.coins >= CONFIG.PLAYER.HEAL_COST;
        const needsHealing = gameState.playerHP < gameState.playerMaxHP;
        domElements.healBtn.disabled = !atHospital || !hasEnoughCoins || !needsHealing;
    }

    // Mise à jour des textes de prix
    if (domElements.swordPrice) {
        domElements.swordPrice.textContent = `${CONFIG.WEAPONS.SWORD_PRICE} 🪙`;
    }
    if (domElements.shieldPrice) {
        domElements.shieldPrice.textContent = `${CONFIG.WEAPONS.SHIELD_PRICE} 🪙`;
    }
    if (domElements.serpePrice) {
        domElements.serpePrice.textContent = `${CONFIG.WEAPONS.SERPE_PRICE} 🪙`;
    }
    if (domElements.pickaxePrice) {
        domElements.pickaxePrice.textContent = `${CONFIG.WEAPONS.PICKAXE_PRICE} 🪙`;
    }
    if (domElements.bottlePrice) {
        domElements.bottlePrice.textContent = `${CONFIG.WEAPONS.BOTTLE_PRICE} 🪙`;
    }
    if (domElements.torchPrice) {
        domElements.torchPrice.textContent = `${CONFIG.WEAPONS.TORCH_PRICE} 🪙`;
    }
    if (domElements.torchPrice) {
        domElements.torchPrice.textContent = `${CONFIG.WEAPONS.TORCH_PRICE} 🪙`;
    }
}

/**
 * Met à jour la visibilité des boutiques et panneaux
 * @param {Object} gameState - État du jeu
 */
export function updateShopVisibility(gameState) {
    // Boutique d'armes
    if (domElements.weaponShop) {
        if (isNearWeaponMerchant(gameState)) {
            domElements.weaponShop.classList.add('visible');
        } else {
            domElements.weaponShop.classList.remove('visible');
        }
    }

    // Hôpital
    if (domElements.hospitalPanel) {
        if (isAtHospital(gameState)) {
            domElements.hospitalPanel.classList.add('visible');
        } else {
            domElements.hospitalPanel.classList.remove('visible');
        }
    }

    // Puits
    if (domElements.wellPanel) {
        if (isAtWell(gameState)) {
            domElements.wellPanel.classList.add('visible');
        } else {
            domElements.wellPanel.classList.remove('visible');
        }
    }

    // Salle du temps
    if (domElements.timeRoomPanel) {
        if (isAtTimeRoom(gameState)) {
            domElements.timeRoomPanel.classList.add('visible');
        } else {
            domElements.timeRoomPanel.classList.remove('visible');
        }
    }

    // Mine
    if (domElements.minePanel) {
        if (isAtMine(gameState)) {
            domElements.minePanel.classList.add('visible');
            // Mettre à jour l'affichage des ressources
            if (domElements.mineResources) {
                const totalMineCoins = 100;
                const coinsExtracted = totalMineCoins - (gameState.mineCoinsRemaining || 0);
                domElements.mineResources.textContent = `${coinsExtracted} / ${totalMineCoins}`;
            }
            // Mettre à jour le nombre de mineurs
            const mineWorkers = Array.isArray(gameState.mineWorkers) ? gameState.mineWorkers : [];
            const mineWorkersEl = document.getElementById('mineWorkers');
            if (mineWorkersEl) {
                mineWorkersEl.textContent = String(mineWorkers.length);
            }
            // Mettre à jour la liste des mineurs
            updateMineWorkersList(gameState);
        } else {
            domElements.minePanel.classList.remove('visible');
        }
    }

    // Goulag
    if (domElements.gulagPanel) {
        if (isAtGulag(gameState)) {
            domElements.gulagPanel.classList.add('visible');
        } else {
            domElements.gulagPanel.classList.remove('visible');
        }
    }

    // Boutique
    if (domElements.shopPanel) {
        if (isNearShop(gameState)) {
            domElements.shopPanel.classList.add('visible');
        } else {
            domElements.shopPanel.classList.remove('visible');
        }
    }

    // Forge
    if (domElements.forgePanel) {
        if (isAtForge(gameState)) {
            domElements.forgePanel.classList.add('visible');
            updateForgeDisplay(gameState);
        } else {
            domElements.forgePanel.classList.remove('visible');
        }
    }

    // Arbre fruitier
    if (domElements.treePanel) {
        if (isAtTree(gameState)) {
            domElements.treePanel.classList.add('visible');
            // Mettre à jour l'affichage des ressources
            if (domElements.treeFood) {
                const totalTreeFood = CONFIG.TREE.MAX_FOOD;
                const foodRemaining = gameState.treeFoodRemaining || 0;
                domElements.treeFood.textContent = `${foodRemaining} / ${totalTreeFood}`;
            }
            // Mettre à jour le nombre de travailleurs
            const treeWorkers = Array.isArray(gameState.treeWorkers) ? gameState.treeWorkers : [];
            const treeWorkersEl = document.getElementById('treeWorkers');
            if (treeWorkersEl) {
                treeWorkersEl.textContent = String(treeWorkers.length);
            }
            // Mettre à jour la liste des travailleurs
            updateTreeWorkersList(gameState);
        } else {
            domElements.treePanel.classList.remove('visible');
        }
    }

    // Mettre à jour le nombre d'habitants
    if (domElements.villagersCount) {
        const villagersArray = Array.isArray(gameState.villagers) ? gameState.villagers : [];
        const villagersCount = villagersArray.length;
        domElements.villagersCount.textContent = String(villagersCount);
    }

    // Le bouton "PECHER" est maintenant dans le panneau du puits, pas besoin de le gérer séparément

    // Masquer la section STATISTIQUES quand on est sur un élément spécial
    const isOnSpecialElement = isAtWell(gameState) || isAtMine(gameState) || 
                               isAtHospital(gameState) || isAtTimeRoom(gameState) ||
                               isAtGulag(gameState) || isAtTree(gameState) || isAtForge(gameState) ||
                               isNearWeaponMerchant(gameState);

    if (domElements.statsSection) {
        if (isOnSpecialElement) {
            domElements.statsSection.style.display = 'none';
        } else {
            domElements.statsSection.style.display = 'block';
        }
    }
}

/**
 * Affiche un message à l'utilisateur
 * @param {string} text - Texte du message
 * @param {number} duration - Durée d'affichage en ms (défaut: 3000)
 */
export function showMessage(text, duration = 3000) {
    if (!domElements.message) return;

    domElements.message.textContent = text;
    domElements.message.classList.add('visible');
    
    setTimeout(() => {
        domElements.message.classList.remove('visible');
    }, duration);
}

/**
 * Crée une particule animée
 * @param {HTMLElement} element - Élément parent
 * @param {string} text - Texte de la particule
 */
export function createParticle(element, text = '+1 🪙') {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.textContent = text;
    particle.style.left = (Math.random() * 100) + '%';
    particle.style.top = '50%';

    element.style.position = 'relative';
    element.appendChild(particle);

    setTimeout(() => {
        particle.remove();
    }, 1000);
}

/**
 * Anime le compteur de pièces
 */
export function animateCoinsDisplay() {
    if (!domElements.coins) return;

    domElements.coins.style.transform = 'scale(1.1)';
    domElements.coins.style.color = '#ff0';
    setTimeout(() => {
        domElements.coins.style.transform = 'scale(1)';
        domElements.coins.style.color = '#0f0';
    }, 300);
}

/**
 * Met à jour la barre de vie
 * @param {Object} gameState - État du jeu
 */
function updateHealthBar(gameState) {
    if (!domElements.healthText) return;

    const hp = gameState.playerHP || 0;
    domElements.healthText.textContent = Math.floor(hp);
}

/**
 * Calcule et met à jour les statistiques affichées
 * @param {Object} gameState - État du jeu
 */
function updateInventoryStats(gameState) {
    if (!domElements.statAttack || !domElements.statDefense || !domElements.statHealth || !domElements.statCoins) return;

    // Calcul de l'attaque
    const attack = calculatePlayerDamage(gameState);
    domElements.statAttack.textContent = attack;

    // Calcul de la défense
    const defense = gameState.equippedShield === 'shield' ? Math.floor(CONFIG.WEAPONS.SHIELD_DEFENSE * 100) : 0;
    domElements.statDefense.textContent = `${defense}%`;

    // Vie
    domElements.statHealth.textContent = `${gameState.playerHP} / ${gameState.playerMaxHP}`;

    // Pièces
    domElements.statCoins.textContent = gameState.coins;
}

/**
 * Met à jour l'affichage de l'inventaire
 * @param {Object} gameState - État du jeu
 */
function updateInventory(gameState) {
    if (!domElements.weaponsList || !domElements.shieldsList || !domElements.toolsList) return;

    const inventory = gameState.inventory || { weapons: [], shields: [], tools: [] };

    // Mise à jour des stats
    updateInventoryStats(gameState);

    // Mise à jour des armes
    if (inventory.weapons.length === 0) {
        domElements.weaponsList.innerHTML = '<div style="color: #0a0; font-size: 14px; text-align: center; padding: 20px;">Aucune arme</div>';
    } else {
        domElements.weaponsList.innerHTML = inventory.weapons.map(weapon => {
            const isEquipped = gameState.equippedWeapon === weapon;
            const weaponName = weapon === 'sword' ? '⚔️ Épée de Bronze' : weapon;
            return `
                <div class="inventory-item-fullscreen ${isEquipped ? 'equipped' : ''}">
                    <div class="inventory-item-name-fullscreen ${isEquipped ? 'equipped' : ''}">${weaponName}</div>
                    <div class="inventory-item-actions-fullscreen">
                        ${isEquipped ? 
                            `<button class="inv-button-fullscreen unequip" data-action="unequip-weapon" data-weapon="${weapon}">Retirer</button>` :
                            `<button class="inv-button-fullscreen" data-action="equip-weapon" data-weapon="${weapon}">Équiper</button>`
                        }
                    </div>
                </div>
            `;
        }).join('');
    }

    // Mise à jour des boucliers
    if (inventory.shields.length === 0) {
        domElements.shieldsList.innerHTML = '<div style="color: #0a0; font-size: 14px; text-align: center; padding: 20px;">Aucun bouclier</div>';
    } else {
        domElements.shieldsList.innerHTML = inventory.shields.map(shield => {
            const isEquipped = gameState.equippedShield === shield;
            const shieldName = shield === 'shield' ? '🛡️ Bouclier' : shield;
            return `
                <div class="inventory-item-fullscreen ${isEquipped ? 'equipped' : ''}">
                    <div class="inventory-item-name-fullscreen ${isEquipped ? 'equipped' : ''}">${shieldName}</div>
                    <div class="inventory-item-actions-fullscreen">
                        ${isEquipped ? 
                            `<button class="inv-button-fullscreen unequip" data-action="unequip-shield" data-shield="${shield}">Retirer</button>` :
                            `<button class="inv-button-fullscreen" data-action="equip-shield" data-shield="${shield}">Équiper</button>`
                        }
                    </div>
                </div>
            `;
        }).join('');
    }

    // Mise à jour des outils
    if (!inventory.tools || inventory.tools.length === 0) {
        domElements.toolsList.innerHTML = '<div style="color: #0a0; font-size: 14px; text-align: center; padding: 20px;">Aucun outil</div>';
    } else {
        domElements.toolsList.innerHTML = inventory.tools.map(tool => {
            let toolName = tool;
            if (tool === 'serpe') {
                toolName = '🌿 Serpe';
            } else if (tool === 'pickaxe') {
                toolName = '⛏️ Pioche';
            } else if (tool === 'bottle') {
                toolName = '🫁 Bouteille d\'oxygène';
            } else if (tool === 'torch') {
                toolName = '🔦 Lampe torche';
            } else if (tool === 'gps') {
                toolName = '📍 GPS';
            }
            const isEquippedBottle = gameState.equippedBottle === tool;
            const isEquippedTorch = gameState.equippedTorch === tool;
            const isEquippedGPS = gameState.equippedGPS === tool;
            const isEquipped = isEquippedBottle || isEquippedTorch || isEquippedGPS;
            // La bouteille et la lampe torche peuvent être équipées
            if (tool === 'bottle') {
                return `
                    <div class="inventory-item-fullscreen ${isEquipped ? 'equipped' : ''}">
                        <div class="inventory-item-name-fullscreen ${isEquipped ? 'equipped' : ''}">${toolName}</div>
                        <div class="inventory-item-actions-fullscreen">
                            ${isEquipped ? 
                                `<button class="inv-button-fullscreen unequip" data-action="unequip-bottle" data-bottle="${tool}">Retirer</button>` :
                                `<button class="inv-button-fullscreen" data-action="equip-bottle" data-bottle="${tool}">Équiper</button>`
                            }
                        </div>
                    </div>
                `;
            } else if (tool === 'torch') {
                return `
                    <div class="inventory-item-fullscreen ${isEquipped ? 'equipped' : ''}">
                        <div class="inventory-item-name-fullscreen ${isEquipped ? 'equipped' : ''}">${toolName}</div>
                        <div class="inventory-item-actions-fullscreen">
                            ${isEquipped ? 
                                `<button class="inv-button-fullscreen unequip" data-action="unequip-torch" data-torch="${tool}">Retirer</button>` :
                                `<button class="inv-button-fullscreen" data-action="equip-torch" data-torch="${tool}">Équiper</button>`
                        }
                    </div>
                </div>
            `;
            } else if (tool === 'gps') {
                return `
                    <div class="inventory-item-fullscreen ${isEquippedGPS ? 'equipped' : ''}">
                        <div class="inventory-item-name-fullscreen ${isEquippedGPS ? 'equipped' : ''}">${toolName}</div>
                        <div class="inventory-item-actions-fullscreen">
                            ${isEquippedGPS ? 
                                `<button class="inv-button-fullscreen unequip" data-action="unequip-gps" data-gps="${tool}">Retirer</button>` :
                                `<button class="inv-button-fullscreen" data-action="equip-gps" data-gps="${tool}">Équiper</button>`
                        }
                    </div>
                </div>
            `;
        } else {
                return `
                    <div class="inventory-item-fullscreen">
                        <div class="inventory-item-name-fullscreen">${toolName}</div>
                    </div>
                `;
            }
        }).join('');
    }
}

/**
 * Ouvre la page d'inventaire plein écran
 */
export function openInventory() {
    const panel = domElements.inventoryFullscreen;
    const leftPanel = document.querySelector('.left-panel');
    const rightPanel = document.querySelector('.right-panel');
    const villagersPanel = document.getElementById('villagersFullscreen');
    
    if (panel) {
        // Fermer le panneau des habitants s'il est ouvert
        if (villagersPanel && villagersPanel.style.display === 'flex') {
            villagersPanel.style.display = 'none';
            // Restaurer les panneaux si nécessaire
            if (leftPanel) {
                leftPanel.style.display = 'flex';
            }
            if (rightPanel) {
                rightPanel.style.display = 'block';
            }
        }
        
        panel.style.display = 'flex';
        if (leftPanel) {
            leftPanel.style.display = 'none';
        }
        if (rightPanel) {
            rightPanel.style.display = 'none';
        }
    }
}

/**
 * Ferme la page d'inventaire plein écran
 */
export function closeInventory() {
    const panel = domElements.inventoryFullscreen;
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
 * Initialise les écouteurs pour fermer l'inventaire (Échap, clic extérieur)
 */
export function setupInventoryCloseListeners() {
    // Fermer avec Échap
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && domElements.inventoryFullscreen && domElements.inventoryFullscreen.style.display === 'flex') {
            closeInventory();
        }
    });

    // Fermer en cliquant en dehors du contenu
    if (domElements.inventoryFullscreen) {
        domElements.inventoryFullscreen.addEventListener('click', (e) => {
            if (e.target === domElements.inventoryFullscreen) {
                closeInventory();
            }
        });
    }
}

/**
 * Configure les écouteurs d'événements pour l'inventaire
 * @param {Function} onEquipWeapon - Callback pour équiper une arme
 * @param {Function} onUnequipWeapon - Callback pour retirer une arme
 * @param {Function} onEquipShield - Callback pour équiper un bouclier
 * @param {Function} onUnequipShield - Callback pour retirer un bouclier
 * @param {Function} onEquipBottle - Callback pour équiper une bouteille
 * @param {Function} onUnequipBottle - Callback pour retirer une bouteille
 * @param {Function} onEquipTorch - Callback pour équiper une torche
 * @param {Function} onUnequipTorch - Callback pour retirer une torche
 * @param {Function} onEquipGPS - Callback pour équiper un GPS
 * @param {Function} onUnequipGPS - Callback pour retirer un GPS
 */
export function setupInventoryListeners(onEquipWeapon, onUnequipWeapon, onEquipShield, onUnequipShield, onEquipBottle, onUnequipBottle, onEquipTorch, onUnequipTorch, onEquipGPS, onUnequipGPS) {
    // Bouton pour ouvrir/fermer l'inventaire
    if (domElements.inventoryToggleBtn) {
        domElements.inventoryToggleBtn.addEventListener('click', () => {
            openInventory();
        });
    }


    // Utiliser la délégation d'événements pour les boutons dynamiques
    const weaponsList = domElements.weaponsList;
    const shieldsList = domElements.shieldsList;

    if (weaponsList) {
        weaponsList.addEventListener('click', (e) => {
            const button = e.target.closest('.inv-button-fullscreen');
            if (!button) return;

            const action = button.dataset.action;
            const weapon = button.dataset.weapon;

            if (action === 'equip-weapon' && onEquipWeapon) {
                onEquipWeapon(weapon);
            } else if (action === 'unequip-weapon' && onUnequipWeapon) {
                onUnequipWeapon();
            }
        });
    }

    if (shieldsList) {
        shieldsList.addEventListener('click', (e) => {
            const button = e.target.closest('.inv-button-fullscreen');
            if (!button) return;

            const action = button.dataset.action;
            const shield = button.dataset.shield;

            if (action === 'equip-shield' && onEquipShield) {
                onEquipShield(shield);
            } else if (action === 'unequip-shield' && onUnequipShield) {
                onUnequipShield();
            }
        });
    }

    const toolsList = domElements.toolsList;
    if (toolsList) {
        toolsList.addEventListener('click', (e) => {
            const button = e.target.closest('.inv-button-fullscreen');
            if (!button) return;

            const action = button.dataset.action;
            const bottle = button.dataset.bottle;
            const torch = button.dataset.torch;
            const gps = button.dataset.gps;

            if (action === 'equip-bottle' && onEquipBottle) {
                onEquipBottle(bottle);
            } else if (action === 'unequip-bottle' && onUnequipBottle) {
                onUnequipBottle();
            } else if (action === 'equip-torch' && onEquipTorch) {
                onEquipTorch(torch);
            } else if (action === 'unequip-torch' && onUnequipTorch) {
                onUnequipTorch();
            } else if (action === 'equip-gps' && onEquipGPS) {
                onEquipGPS(gps);
            } else if (action === 'unequip-gps' && onUnequipGPS) {
                onUnequipGPS();
            }
        });
    }
}

// Référence à l'état du combat pour ui.js
let combatStateRef = null;

/**
 * Affiche l'interface de combat
 * @param {Object} gameState - État du jeu
 * @param {Object} monster - Monstre à combattre
 */
export function showCombatInterface(gameState, monster) {
    if (!domElements.worldMap || !domElements.combatInterface) return;

    // Masquer la carte
    domElements.worldMap.style.display = 'none';
    
    // Afficher l'interface de combat
    domElements.combatInterface.style.display = 'flex';
    
    // Initialiser l'affichage
    updateCombatDisplay(gameState, monster);
}

/**
 * Masque l'interface de combat et réaffiche la carte
 */
export function hideCombatInterface() {
    if (!domElements.worldMap || !domElements.combatInterface) return;

    // Masquer l'interface de combat
    domElements.combatInterface.style.display = 'none';
    
    // Réafficher la carte
    domElements.worldMap.style.display = 'flex';
}

/**
 * Met à jour l'affichage du combat
 * @param {Object} gameState - État du jeu
 * @param {Object} monster - Monstre
 */
export function updateCombatDisplay(gameState, monster) {
    const currentCombatState = getCombatStateFromSystem();
    if (!currentCombatState) return;

        // Nom du monstre
        if (domElements.combatEnemyName) {
            let monsterName;
            if (currentCombatState.monster.type === 'goblin') {
                monsterName = '👺 Goblin';
            } else if (currentCombatState.monster.type === 'orc') {
                monsterName = '👹 Orc';
            } else if (currentCombatState.monster.type === 'hellgate') {
                monsterName = '🔥 Antre des enfers';
            } else {
                monsterName = '👹 Monstre';
            }
            domElements.combatEnemyName.textContent = monsterName;
        }

        // HP du monstre
        const monsterHP = currentCombatState.monster.hp;
        const monsterMaxHP = currentCombatState.monster.maxHp;
        const monsterPercentage = Math.max(0, Math.min(100, (monsterHP / monsterMaxHP) * 100));

        if (domElements.combatEnemyHPBar) {
            domElements.combatEnemyHPBar.style.width = `${monsterPercentage}%`;
        }
        if (domElements.combatEnemyHPText) {
            domElements.combatEnemyHPText.textContent = `HP: ${Math.floor(monsterHP)} / ${monsterMaxHP}`;
        }

        // HP du joueur
        const playerHP = currentCombatState.playerHP;
        const playerMaxHP = currentCombatState.playerMaxHP;
        const playerPercentage = Math.max(0, Math.min(100, (playerHP / playerMaxHP) * 100));

        if (domElements.combatPlayerHPBar) {
            domElements.combatPlayerHPBar.style.width = `${playerPercentage}%`;
        }
        if (domElements.combatPlayerHPText) {
            domElements.combatPlayerHPText.textContent = `HP: ${Math.floor(playerHP)} / ${playerMaxHP}`;
        }

        // Journal de combat
        if (domElements.combatLogContent) {
            domElements.combatLogContent.innerHTML = currentCombatState.log.map(entry => 
                `<div class="combat-log-entry">[Tour ${entry.turn}] ${entry.message}</div>`
            ).join('');
            // Scroll vers le bas
            domElements.combatLogContent.scrollTop = domElements.combatLogContent.scrollHeight;
        }

        // Activer/désactiver les boutons selon le tour
        const isPlayerTurn = currentCombatState.isPlayerTurn;
        if (domElements.combatAttackBtn) {
            domElements.combatAttackBtn.disabled = !isPlayerTurn;
        }
        if (domElements.combatDefendBtn) {
            domElements.combatDefendBtn.disabled = !isPlayerTurn;
        }
        if (domElements.combatFleeBtn) {
            domElements.combatFleeBtn.disabled = !isPlayerTurn;
        }
}

/**
 * Met à jour la liste des travailleurs de l'arbre dans le panneau
 * @param {Object} gameState - État du jeu
 */
export function updateTreeWorkersList(gameState) {
    const treeWorkersList = getDOMElement('treeWorkersList');
    if (!treeWorkersList) return;

    const treeWorkers = Array.isArray(gameState.treeWorkers) ? gameState.treeWorkers : [];
    const villagers = Array.isArray(gameState.villagers) ? gameState.villagers : [];

    if (treeWorkers.length === 0) {
        treeWorkersList.innerHTML = '<div style="color: #0a0; font-size: 11px; text-align: center; padding: 5px;">Aucun travailleur</div>';
        return;
    }

    treeWorkersList.innerHTML = treeWorkers.map((worker) => {
        // Trouver le nom et les compétences du villageois
        const villager = villagers.find(v => v.id === worker.villagerId);
        const workerName = villager ? villager.name : worker.villagerName || 'Inconnu';
        const skills = villager?.skills || { miner: 1, cueillir: 1 };
        const cueillirSkill = skills.cueillir || 1;
        
        return `
            <div class="tree-worker-item" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; padding: 5px; background: #001100; border: 1px solid #0a0;">
                <div style="display: flex; flex-direction: column; gap: 2px;">
                    <span style="color: #0f0; font-size: 11px;">🌳 ${workerName}</span>
                    <span style="color: #0a0; font-size: 9px;">🌿 Cueillir: ${cueillirSkill}</span>
                </div>
                <button class="buy-button fire-tree-worker-btn fire-btn-small" data-worker-id="${worker.villagerId}" style="padding: 2px 6px; font-size: 9px; margin: 0;">
                    Virer
                </button>
            </div>
        `;
    }).join('');

    // Attacher les gestionnaires d'événements pour les boutons "Virer"
    const fireButtons = treeWorkersList.querySelectorAll('.fire-tree-worker-btn');
    fireButtons.forEach(btn => {
        // Supprimer les anciens listeners
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        newBtn.addEventListener('click', (e) => {
            const villagerId = parseInt(e.target.dataset.workerId);
            if (window.gameInstance && typeof window.gameInstance.handleFireTreeWorker === 'function') {
                window.gameInstance.handleFireTreeWorker(villagerId);
            }
        });
    });
}

/**
 * Met à jour la liste des mineurs dans le panneau de la mine
 * @param {Object} gameState - État du jeu
 */
export function updateMineWorkersList(gameState) {
    const mineWorkersList = getDOMElement('mineWorkersList');
    if (!mineWorkersList) return;

    const mineWorkers = Array.isArray(gameState.mineWorkers) ? gameState.mineWorkers : [];
    const villagers = Array.isArray(gameState.villagers) ? gameState.villagers : [];

    if (mineWorkers.length === 0) {
        mineWorkersList.innerHTML = '<div style="color: #0a0; font-size: 11px; text-align: center; padding: 5px;">Aucun mineur</div>';
        return;
    }

    mineWorkersList.innerHTML = mineWorkers.map((worker) => {
        // Trouver le nom et les compétences du villageois
        const villager = villagers.find(v => v.id === worker.villagerId);
        const workerName = villager ? villager.name : worker.villagerName || 'Inconnu';
        const skills = villager?.skills || { miner: 1, cueillir: 1 };
        const minerSkill = skills.miner || 1;
        
        return `
            <div class="mine-worker-item" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; padding: 5px; background: #001100; border: 1px solid #0a0;">
                <div style="display: flex; flex-direction: column; gap: 2px;">
                    <span style="color: #0f0; font-size: 11px;">⛏️ ${workerName}</span>
                    <span style="color: #0a0; font-size: 9px;">⛏️ Miner: ${minerSkill}</span>
                </div>
                <button class="buy-button fire-miner-btn fire-btn-small" data-worker-id="${worker.villagerId}" style="padding: 2px 6px; font-size: 9px; margin: 0;">
                    Virer
                </button>
            </div>
        `;
    }).join('');

    // Attacher les gestionnaires d'événements pour les boutons "Virer"
    const fireButtons = mineWorkersList.querySelectorAll('.fire-miner-btn');
    fireButtons.forEach(btn => {
        // Supprimer les anciens listeners
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        newBtn.addEventListener('click', (e) => {
            const villagerId = parseInt(e.target.dataset.workerId);
            if (window.gameInstance && typeof window.gameInstance.handleFireMiner === 'function') {
                window.gameInstance.handleFireMiner(villagerId);
            }
        });
    });
}

/**
 * Affiche l'écran de fin de partie
 * @param {number} score - Score final (nombre de pièces)
 */
export function showGameOverScreen(score) {
    if (!domElements.gameOverScreen) return;

    // Afficher le score
    if (domElements.finalScore) {
        domElements.finalScore.textContent = score;
    }

    // Afficher les meilleurs scores
    displayHighScores();

    // Afficher l'écran
    domElements.gameOverScreen.style.display = 'flex';

    // Focus sur le champ des initiales
    if (domElements.initialsInput) {
        setTimeout(() => {
            domElements.initialsInput.focus();
        }, 100);
    }
}

/**
 * Masque l'écran de fin de partie
 */
export function hideGameOverScreen() {
    if (domElements.gameOverScreen) {
        domElements.gameOverScreen.style.display = 'none';
    }
    if (domElements.initialsInput) {
        domElements.initialsInput.value = '';
    }
}

/**
 * Affiche les meilleurs scores
 */
export function displayHighScores() {
    if (!domElements.highScoresContainer) return;

    // Importer dynamiquement pour éviter les dépendances circulaires
    import('./scores.js').then(({ getHighScores }) => {
        const scores = getHighScores();
        
        if (scores.length === 0) {
            domElements.highScoresContainer.innerHTML = '<div class="high-scores-title">Aucun score enregistré</div>';
            return;
        }

        let html = '<div class="high-scores-title">╔═══ MEILLEURS SCORES ═══╗</div>';
        scores.forEach((score, index) => {
            html += `
                <div class="high-score-item">
                    <span class="high-score-rank">#${index + 1}</span>
                    <span class="high-score-initials">${score.initials}</span>
                    <span class="high-score-value">${score.score} 🪙</span>
                </div>
            `;
        });
        domElements.highScoresContainer.innerHTML = html;
    });
}

/**
 * Configure les écouteurs pour l'écran de fin de partie
 * @param {Function} onSubmitScore - Callback pour enregistrer le score
 * @param {Function} onRestart - Callback pour redémarrer
 */
export function setupGameOverListeners(onSubmitScore, onRestart) {
    if (domElements.submitScoreBtn) {
        domElements.submitScoreBtn.addEventListener('click', () => {
            const initials = domElements.initialsInput ? domElements.initialsInput.value.trim() : '';
            if (initials.length > 0) {
                onSubmitScore(initials);
            } else {
                showMessage('Veuillez entrer vos initiales !');
            }
        });
    }

    if (domElements.initialsInput) {
        domElements.initialsInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const initials = domElements.initialsInput.value.trim();
                if (initials.length > 0) {
                    onSubmitScore(initials);
                }
            }
        });
    }

    if (domElements.restartBtn) {
        domElements.restartBtn.addEventListener('click', () => {
            onRestart();
        });
    }
}

/**
 * Met à jour l'affichage de la forge
 * @param {Object} gameState - État du jeu
 */
function updateForgeDisplay(gameState) {
    // Afficher le nom du forgeron
    if (domElements.forgeWorkerName) {
        if (gameState.forgeWorker) {
            const villager = gameState.villagers.find(v => v.id === gameState.forgeWorker);
            domElements.forgeWorkerName.textContent = villager ? villager.name : 'Inconnu';
        } else {
            domElements.forgeWorkerName.textContent = 'Aucun';
        }
    }
    
    // Afficher/masquer la section d'amélioration
    if (domElements.forgeUpgradeSection) {
        if (gameState.forgeWorker) {
            domElements.forgeUpgradeSection.style.display = 'block';
            updateForgeWeaponsList(gameState);
        } else {
            domElements.forgeUpgradeSection.style.display = 'none';
        }
    }
    
    // Activer/désactiver le bouton d'embauche
    if (domElements.hireForgeWorkerBtn) {
        const hasAvailableVillager = gameState.villagers.some(v => {
            const isWorking = 
                (gameState.mineWorkers && gameState.mineWorkers.some(w => w.villagerId === v.id)) ||
                (gameState.treeWorkers && gameState.treeWorkers.some(w => w.villagerId === v.id)) ||
                (gameState.forgeWorker === v.id);
            return !isWorking;
        });
        domElements.hireForgeWorkerBtn.disabled = !hasAvailableVillager || gameState.forgeWorker !== null;
    }
}

/**
 * Met à jour la liste des armes améliorables dans la forge
 * @param {Object} gameState - État du jeu
 */
function updateForgeWeaponsList(gameState) {
    if (!domElements.forgeWeaponsList) return;
    
    const weapons = gameState.inventory?.weapons || [];
    if (weapons.length === 0) {
        domElements.forgeWeaponsList.innerHTML = '<div style="color: #888; font-size: 12px;">Aucune arme dans l\'inventaire</div>';
        return;
    }
    
    let html = '';
    weapons.forEach((weapon, index) => {
        const upgradeCount = (gameState.weaponUpgrades && gameState.weaponUpgrades[index]) || 0;
        const upgradeCost = CONFIG.FORGE.BASE_UPGRADE_COST * (upgradeCount + 1);
        const canUpgrade = upgradeCount < CONFIG.FORGE.MAX_UPGRADES && gameState.coins >= upgradeCost;
        const damageBonus = upgradeCount * CONFIG.FORGE.UPGRADE_DAMAGE_BONUS;
        
        html += `
            <div class="shop-item" style="margin-top: 10px;">
                <div class="shop-item-name">⚔️ ${weapon === 'sword' ? 'Épée' : weapon}</div>
                <div class="shop-item-desc">Améliorations: ${upgradeCount}/${CONFIG.FORGE.MAX_UPGRADES} (+${damageBonus} dégâts)</div>
                <div class="shop-item-price">${upgradeCost} 🪙</div>
                <button class="buy-button upgrade-weapon-btn" data-weapon-index="${index}" ${!canUpgrade ? 'disabled' : ''}>
                    Améliorer
                </button>
            </div>
        `;
    });
    
    domElements.forgeWeaponsList.innerHTML = html;
}
