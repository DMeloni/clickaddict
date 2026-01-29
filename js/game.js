/**
 * Module principal du jeu
 * Coordonne tous les modules et gère le cycle de vie du jeu
 */

import { CONFIG } from './config.js';
import { validateGameState } from './storage.js';
import { createMap } from './map.js';
import { movePlayer, handlePlayerClick, isAtTree, isAtHellgate } from './player.js';
import { initializeMonsters, checkAndMoveMonsters, hasMonsterAt } from './monsters.js';
import { addScore, getHighScores } from './scores.js';
import {
    initCombat,
    getCombatState,
    resetCombat
} from './combat-system.js';
import {
    initializeDOM,
    updateDisplay,
    updateShopVisibility,
    showMessage,
    animateCoinsDisplay,
    getDOMElement,
    setupInventoryListeners as setupUIInventoryListeners,
    setupInventoryCloseListeners,
    showCombatInterface,
    hideCombatInterface,
    updateCombatDisplay,
    showGameOverScreen,
    hideGameOverScreen,
    setupGameOverListeners,
    displayHighScores,
    closeInventory,
    updateMineWorkersList,
    updateTreeWorkersList
} from './ui.js';
import {
    recruitVillager,
    showVillagersPanel,
    hideVillagersPanel,
    updateVillagersList,
    deleteVillager
} from './villagers.js';
import { preloadNames } from './names.js';
import {
    handleMineClick,
    hireMiner,
    updateMineWorkers,
    fireMiner
} from './mine.js';
import {
    handleTreeClick,
    hireTreeWorker,
    updateTreeWorkers,
    fireTreeWorker
} from './tree.js';
import {
    startTimer,
    stopTimer,
    updateTimerDisplay
} from './timer.js';
import {
    handleClick,
    handleBuySword,
    handleBuyShield,
    handleBuySerpe,
    handleBuyPickaxe,
    handleBuyBottle,
    handleBuyTorch,
    handleEquipWeapon,
    handleUnequipWeapon,
    handleEquipShield,
    handleUnequipShield,
    handleEquipBottle,
    handleUnequipBottle,
    handleEquipTorch,
    handleUnequipTorch,
    handleBuyGPS,
    handleEquipGPS,
    handleUnequipGPS,
    handleHeal,
    handleBreathe
} from './actions.js';
import { getMaxTimerDuration } from './inventory.js';
import {
    handleCombatAttack,
    handleCombatDefend,
    handleCombatFlee,
    endCombat
} from './combat-handler.js';

/**
 * Génère une position aléatoire sur la carte
 * @param {Array} usedPositions - Positions déjà utilisées
 * @returns {Object} Position {x, y}
 */
function getRandomPosition(usedPositions = []) {
    let x, y;
    let attempts = 0;
    const maxAttempts = 1000;
    
    do {
        x = Math.floor(Math.random() * CONFIG.MAP_WIDTH);
        y = Math.floor(Math.random() * CONFIG.MAP_HEIGHT);
        attempts++;
    } while (
        attempts < maxAttempts &&
        usedPositions.some(pos => pos.x === x && pos.y === y)
    );
    
    return { x, y };
}

/**
 * Mélange aléatoirement les positions des éléments de la carte
 * @returns {Object} Positions mélangées
 */
function shuffleMapPositions() {
    const usedPositions = [];
    
    // Le joueur garde sa position de départ
    const playerPos = { ...CONFIG.POSITIONS.PLAYER };
    usedPositions.push(playerPos);
    
    // Générer des positions aléatoires pour tous les autres éléments
    const weaponMerchantPos = getRandomPosition(usedPositions);
    usedPositions.push(weaponMerchantPos);
    
    const hospitalPos = getRandomPosition(usedPositions);
    usedPositions.push(hospitalPos);
    
    const timeRoomPos = getRandomPosition(usedPositions);
    usedPositions.push(timeRoomPos);
    
    const wellPos = getRandomPosition(usedPositions);
    usedPositions.push(wellPos);
    
    const minePos = getRandomPosition(usedPositions);
    usedPositions.push(minePos);
    
    const gulagPos = getRandomPosition(usedPositions);
    usedPositions.push(gulagPos);
    
    const treePos = getRandomPosition(usedPositions);
    usedPositions.push(treePos);
    
    const shopPos = getRandomPosition(usedPositions);
    usedPositions.push(shopPos);
    
    const hellgatePos = getRandomPosition(usedPositions);
    usedPositions.push(hellgatePos);
    
    const forgePos = getRandomPosition(usedPositions);
    usedPositions.push(forgePos);
    
    // Ajouter 2 mines supplémentaires
    const mine2Pos = getRandomPosition(usedPositions);
    usedPositions.push(mine2Pos);
    
    const mine3Pos = getRandomPosition(usedPositions);
    usedPositions.push(mine3Pos);
    
    // Ajouter 4 arbres fruitiers supplémentaires
    const tree2Pos = getRandomPosition(usedPositions);
    usedPositions.push(tree2Pos);
    
    const tree3Pos = getRandomPosition(usedPositions);
    usedPositions.push(tree3Pos);
    
    const tree4Pos = getRandomPosition(usedPositions);
    usedPositions.push(tree4Pos);
    
    const tree5Pos = getRandomPosition(usedPositions);
    usedPositions.push(tree5Pos);
    
    return {
        playerPos,
        weaponMerchantPos,
        hospitalPos,
        timeRoomPos,
        wellPos,
        minePos,
        mine2Pos,
        mine3Pos,
        gulagPos,
        treePos,
        tree2Pos,
        tree3Pos,
        tree4Pos,
        tree5Pos,
        shopPos,
        hellgatePos,
        forgePos,
        usedPositions // Retourner aussi les positions utilisées pour les monstres
    };
}

/**
 * Génère les obstacles autour de l'Antre des enfers
 * @param {Object} hellgatePos - Position de l'antre
 * @param {Array} usedPositions - Positions déjà utilisées
 * @returns {Array} Liste des obstacles
 */
function generateHellgateObstacles(hellgatePos, usedPositions) {
    const obstacles = [];
    const radius = 5;
    const openings = ['top', 'bottom', 'right']; // 3 ouvertures : haut, bas, droite
    
    // Générer un cercle d'obstacles
    for (let dx = -radius; dx <= radius; dx++) {
        for (let dy = -radius; dy <= radius; dy++) {
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // Si on est à environ 5 cases de distance (avec une petite marge)
            if (distance >= radius - 0.5 && distance <= radius + 0.5) {
                const x = hellgatePos.x + dx;
                const y = hellgatePos.y + dy;
                
                // Vérifier que c'est dans les limites
                if (x >= 0 && x < CONFIG.MAP_WIDTH && y >= 0 && y < CONFIG.MAP_HEIGHT) {
                    // Vérifier si c'est une ouverture
                    let isOpening = false;
                    if (openings.includes('top') && dy < -radius + 1 && Math.abs(dx) <= 1) {
                        isOpening = true;
                    }
                    if (openings.includes('bottom') && dy > radius - 1 && Math.abs(dx) <= 1) {
                        isOpening = true;
                    }
                    if (openings.includes('right') && dx > radius - 1 && Math.abs(dy) <= 1) {
                        isOpening = true;
                    }
                    if (openings.includes('left') && dx < -radius + 1 && Math.abs(dy) <= 1) {
                        isOpening = true;
                    }
                    
                    if (!isOpening) {
                        obstacles.push({ x, y });
                        usedPositions.push({ x, y });
                    }
                }
            }
        }
    }
    
    return obstacles;
}

/**
 * Génère des obstacles aléatoires sur la carte
 * @param {Array} usedPositions - Positions déjà utilisées
 * @param {number} count - Nombre d'obstacles à générer
 * @returns {Array} Liste des obstacles
 */
function generateRandomObstacles(usedPositions, count) {
    const obstacles = [];
    
    for (let i = 0; i < count; i++) {
        let attempts = 0;
        let x, y;
        
        do {
            x = Math.floor(Math.random() * CONFIG.MAP_WIDTH);
            y = Math.floor(Math.random() * CONFIG.MAP_HEIGHT);
            attempts++;
        } while (
            attempts < 1000 &&
            usedPositions.some(pos => pos.x === x && pos.y === y)
        );
        
        if (attempts < 1000) {
            obstacles.push({ x, y });
            usedPositions.push({ x, y });
        }
    }
    
    return obstacles;
}

/**
 * État initial du jeu
 */
function getInitialGameState() {
    // Mélanger les positions des éléments de la carte
    const positions = shuffleMapPositions();
    
    // Générer les obstacles autour de l'antre
    const hellgateObstacles = generateHellgateObstacles(positions.hellgatePos, positions.usedPositions);
    
    // Générer 20 obstacles aléatoires
    const randomObstacles = generateRandomObstacles(positions.usedPositions, 20);
    
    // Combiner tous les obstacles
    const allObstacles = [...hellgateObstacles, ...randomObstacles];
    
    return {
        coins: 0,
        food: 10,
        playerPos: positions.playerPos,
        weaponMerchantPos: positions.weaponMerchantPos,
        hospitalPos: positions.hospitalPos,
        timeRoomPos: positions.timeRoomPos,
        wellPos: positions.wellPos,
        wellCoinsRemaining: CONFIG.WELL.MAX_COINS,
        minePos: positions.minePos,
        mineCoinsRemaining: CONFIG.MINE.MAX_COINS,
        mineWorkers: [],
        mine2Pos: positions.mine2Pos,
        mine2CoinsRemaining: CONFIG.MINE.MAX_COINS,
        mine2Workers: [],
        mine3Pos: positions.mine3Pos,
        mine3CoinsRemaining: CONFIG.MINE.MAX_COINS,
        mine3Workers: [],
        treePos: positions.treePos,
        treeFoodRemaining: CONFIG.TREE.MAX_FOOD,
        treeWorkers: [],
        tree2Pos: positions.tree2Pos,
        tree2FoodRemaining: CONFIG.TREE.MAX_FOOD,
        tree2Workers: [],
        tree3Pos: positions.tree3Pos,
        tree3FoodRemaining: CONFIG.TREE.MAX_FOOD,
        tree3Workers: [],
        tree4Pos: positions.tree4Pos,
        tree4FoodRemaining: CONFIG.TREE.MAX_FOOD,
        tree4Workers: [],
        tree5Pos: positions.tree5Pos,
        tree5FoodRemaining: CONFIG.TREE.MAX_FOOD,
        tree5Workers: [],
        gulagPos: positions.gulagPos,
        shopPos: positions.shopPos,
        hellgatePos: positions.hellgatePos,
        hellgateNextSpawn: Date.now() + 60000, // 60 secondes
        hellgateSpawnCount: 0, // Compteur de monstres générés par l'antre
        forgePos: positions.forgePos,
        forgeWorker: null, // Villageois assigné à la forge (un seul)
        obstacles: allObstacles,
        villagers: [],
        monsters: initializeMonsters(positions.usedPositions),
        weapons: {
            sword: false,
            shield: false
        },
        inventory: {
            weapons: [],
            shields: [],
            tools: []
        },
        equippedWeapon: null,
        equippedShield: null,
        equippedBottle: null,
        equippedGPS: null,
        weaponUpgrades: {}, // Stocke les améliorations par index d'arme
        playerHP: CONFIG.PLAYER.STARTING_HP,
        playerMaxHP: CONFIG.PLAYER.MAX_HP,
        clickPower: 1,
        totalClicks: 0,
        totalCoinsGenerated: 0
    };
}

/**
 * Classe principale du jeu
 */
class Game {
    constructor() {
        this.gameState = null;
        this.workerInterval = null;
        this.autoSaveInterval = null;
        this.timerInterval = null;
        this.monsterMoveInterval = null;
        this.timeRemaining = CONFIG.TIMER.DURATION;
        this.isGameOver = false;
        this.isFishingCooldown = false;
        this.isMiningCooldown = false;
        this.isTreeCooldown = false;
        this.isBreathingCooldown = false;
    }

    /**
     * Initialise le jeu
     */
    init() {
        // Initialiser le DOM
        initializeDOM();

        // Précharger les prénoms pour éviter le délai au premier recrutement
        preloadNames().catch(err => {
            console.warn('Impossible de précharger les prénoms:', err);
        });

        // Créer un nouvel état de jeu
        this.gameState = validateGameState(null, getInitialGameState());

        // Initialiser le timer avec la durée maximale (peut être augmentée par la bouteille)
        this.timeRemaining = getMaxTimerDuration(this.gameState);

        // Initialiser l'affichage
        this.refreshDisplay();
        this.setupEventListeners();
        this.setupInventoryListeners();
        setupInventoryCloseListeners();
        this.setupGameOverListeners();
        this.startGameLoops();
        this.startTimer();
    }

    /**
     * Configure les écouteurs d'événements de l'inventaire
     */
    setupInventoryListeners() {
        setupUIInventoryListeners(
            (weapon) => this.handleEquipWeapon(weapon),
            () => this.handleUnequipWeapon(),
            (shield) => this.handleEquipShield(shield),
            () => this.handleUnequipShield(),
            (bottle) => this.handleEquipBottle(bottle),
            () => this.handleUnequipBottle(),
            (torch) => this.handleEquipTorch(torch),
            () => this.handleUnequipTorch(),
            (gps) => this.handleEquipGPS(gps),
            () => this.handleUnequipGPS()
        );
    }

    /**
     * Configure les écouteurs d'événements
     */
    setupEventListeners() {
        // Bouton de clic
        const clickBtn = getDOMElement('clickBtn');
        if (clickBtn) {
            clickBtn.addEventListener('click', () => this.handleClick());
        }
        const mineBtn = getDOMElement('mineBtn');
        if (mineBtn) {
            mineBtn.addEventListener('click', () => this.handleMineClick());
        }
        const treeBtn = getDOMElement('treeBtn');
        if (treeBtn) {
            treeBtn.addEventListener('click', () => this.handleTreeClick());
        }
        const breatheBtn = getDOMElement('breatheBtn');
        if (breatheBtn) {
            breatheBtn.addEventListener('click', () => this.handleBreathe());
        }
        const recruitBtn = getDOMElement('recruitBtn');
        if (recruitBtn) {
            recruitBtn.addEventListener('click', () => {
                this.handleRecruit();
            });
        }

        const hireMinerBtn = getDOMElement('hireMinerBtn');
        if (hireMinerBtn) {
            hireMinerBtn.addEventListener('click', () => {
                this.handleHireMiner();
            });
        }

        const hireTreeWorkerBtn = getDOMElement('hireTreeWorkerBtn');
        if (hireTreeWorkerBtn) {
            hireTreeWorkerBtn.addEventListener('click', () => {
                this.handleHireTreeWorker();
            });
        }

        const hireForgeWorkerBtn = getDOMElement('hireForgeWorkerBtn');
        if (hireForgeWorkerBtn) {
            hireForgeWorkerBtn.addEventListener('click', () => {
                this.handleHireForgeWorker();
            });
        }

        // Event listener pour les boutons d'amélioration d'armes (délégation d'événements)
        const forgeWeaponsList = getDOMElement('forgeWeaponsList');
        if (forgeWeaponsList) {
            forgeWeaponsList.addEventListener('click', (e) => {
                const button = e.target.closest('.upgrade-weapon-btn');
                if (button) {
                    const weaponIndex = parseInt(button.dataset.weaponIndex);
                    if (!isNaN(weaponIndex)) {
                        this.handleUpgradeWeapon(weaponIndex);
                    }
                }
            });
        }

        const healBtn = getDOMElement('healBtn');
        if (healBtn) {
            healBtn.addEventListener('click', () => {
                this.handleHeal();
            });
        }

        // Gestionnaire de clic sur la case des habitants
        const villagersDisplayEl = getDOMElement('villagersDisplay');
        if (villagersDisplayEl) {
            villagersDisplayEl.addEventListener('click', () => {
                this.showVillagersPanel();
            });
        }

        // Bouton "Carte" dans la barre du haut
        const mapToggleBtn = getDOMElement('mapToggleBtn');
        if (mapToggleBtn) {
            mapToggleBtn.addEventListener('click', () => {
                this.showMap();
            });
        }

        // Boutons d'achat
        const buySwordBtn = getDOMElement('buySwordBtn');
        if (buySwordBtn) {
            buySwordBtn.addEventListener('click', () => this.handleBuySword());
        }

        const buyShieldBtn = getDOMElement('buyShieldBtn');
        if (buyShieldBtn) {
            buyShieldBtn.addEventListener('click', () => this.handleBuyShield());
        }

        const buySerpeBtn = getDOMElement('buySerpeBtn');
        if (buySerpeBtn) {
            buySerpeBtn.addEventListener('click', () => this.handleBuySerpe());
        }

        const buyPickaxeBtn = getDOMElement('buyPickaxeBtn');
        if (buyPickaxeBtn) {
            buyPickaxeBtn.addEventListener('click', () => this.handleBuyPickaxe());
        }

        const buyBottleBtn = getDOMElement('buyBottleBtn');
        if (buyBottleBtn) {
            buyBottleBtn.addEventListener('click', () => this.handleBuyBottle());
        }

        const buyTorchBtn = getDOMElement('buyTorchBtn');
        if (buyTorchBtn) {
            buyTorchBtn.addEventListener('click', () => this.handleBuyTorch());
        }

        const buyGpsBtn = getDOMElement('buyGpsBtn');
        if (buyGpsBtn) {
            buyGpsBtn.addEventListener('click', () => this.handleBuyGPS());
        }

        // Gestion du clavier
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    /**
     * Gère les touches du clavier
     * @param {KeyboardEvent} e - Événement clavier
     */
    handleKeyDown(e) {
        // Flèches directionnelles
        if (e.key === 'ArrowUp') this.movePlayer(0, -1);
        else if (e.key === 'ArrowDown') this.movePlayer(0, 1);
        else if (e.key === 'ArrowLeft') this.movePlayer(-1, 0);
        else if (e.key === 'ArrowRight') this.movePlayer(1, 0);
        // WASD (QWERTY)
        else if (e.key === 'w' || e.key === 'W') this.movePlayer(0, -1);
        else if (e.key === 's' || e.key === 'S') this.movePlayer(0, 1);
        else if (e.key === 'a' || e.key === 'A') this.movePlayer(-1, 0);
        else if (e.key === 'd' || e.key === 'D') this.movePlayer(1, 0);
        // ZQSD (AZERTY)
        else if (e.key === 'z' || e.key === 'Z') this.movePlayer(0, -1);
        else if (e.key === 'q' || e.key === 'Q') this.movePlayer(-1, 0);
    }

    /**
     * Déplace le joueur
     * @param {number} dx - Déplacement en X
     * @param {number} dy - Déplacement en Y
     */
    movePlayer(dx, dy) {
        // Si la partie est terminée, ne pas permettre le déplacement
        if (this.isGameOver) {
            return;
        }

        // Si un combat est en cours, ne pas permettre le déplacement
        if (getCombatState()) {
            showMessage('Terminez le combat d\'abord !');
            return;
        }

        const moved = movePlayer(
            this.gameState,
            dx,
            dy,
            (monster) => {
                // Collision avec un monstre - démarrer le combat
                this.startCombat(monster);
            },
            (monster) => {
                // Collision avec un monstre - démarrer le combat
                this.startCombat(monster);
            }
        );
        
        // Vérifier si le joueur est sur l'Antre des enfers
        if (moved && isAtHellgate(this.gameState)) {
            // Créer un monstre spécial pour l'antre
            const hellgateMonster = {
                x: this.gameState.hellgatePos.x,
                y: this.gameState.hellgatePos.y,
                type: 'hellgate',
                hp: CONFIG.COMBAT.MONSTER_HP.hellgate,
                maxHp: CONFIG.COMBAT.MONSTER_HP.hellgate
            };
            this.startCombat(hellgateMonster);
        }

        if (moved) {
            this.refreshDisplay();
        }
    }

    /**
     * Gère le clic du joueur
     */
    handleClick() {
        if (this.isGameOver) {
            return;
        }
        handleClick(
            this.gameState,
            (value) => { this.isFishingCooldown = value; },
            () => this.isFishingCooldown,
            handlePlayerClick,
            () => this.refreshDisplay()
        );
    }

    /**
     * Gère le clic pour piocher à la mine
     */
    handleMineClick() {
        if (this.isGameOver) {
            return;
        }
        handleMineClick(
            this.gameState,
            (value) => { this.isMiningCooldown = value; },
            () => this.isMiningCooldown,
            () => this.refreshDisplay()
        );
    }

    /**
     * Gère le clic pour cueillir sur l'arbre fruitier
     */
    handleTreeClick() {
        if (this.isGameOver) {
            return;
        }
        handleTreeClick(
            this.gameState,
            (value) => { this.isTreeCooldown = value; },
            () => this.isTreeCooldown,
            () => this.refreshDisplay()
        );
    }

    /**
     * Gère le clic pour respirer dans la salle du temps
     */
    handleBreathe() {
        if (this.isGameOver) {
            return;
        }
        handleBreathe(
            this.gameState,
            (value) => { this.isBreathingCooldown = value; },
            () => this.isBreathingCooldown,
            () => {
                // Ajouter 1 seconde au timer
                const maxDuration = getMaxTimerDuration(this.gameState);
                this.timeRemaining = Math.min(maxDuration, this.timeRemaining + 1);
                updateTimerDisplay(this.timeRemaining, maxDuration);
                this.refreshDisplay();
            }
        );
    }

    /**
     * Gère le recrutement d'un habitant
     */
    async handleRecruit() {
        if (this.isGameOver) {
            return;
        }
        const result = await recruitVillager(this.gameState);
        if (result.success) {
            showMessage(result.message);
            updateDisplay(this.gameState);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Embauche un habitant pour travailler à la mine
     */
    handleHireMiner() {
        if (this.isGameOver) {
            return;
        }
        const result = hireMiner(this.gameState);
        if (result.success) {
            showMessage(result.message);
            updateDisplay(this.gameState);
            // Mettre à jour la liste des villageois si le panneau est ouvert
            const villagersPanel = getDOMElement('villagersFullscreen');
            if (villagersPanel && villagersPanel.style.display === 'flex') {
                updateVillagersList(this.gameState);
            }
            // Mettre à jour la liste des mineurs
            updateMineWorkersList(this.gameState);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Embauche un habitant pour travailler sur l'arbre fruitier
     */
    handleHireTreeWorker() {
        if (this.isGameOver) {
            return;
        }
        const result = hireTreeWorker(this.gameState);
        if (result.success) {
            showMessage(result.message);
            updateDisplay(this.gameState);
            // Mettre à jour la liste des villageois si le panneau est ouvert
            const villagersPanel = getDOMElement('villagersFullscreen');
            if (villagersPanel && villagersPanel.style.display === 'flex') {
                updateVillagersList(this.gameState);
            }
            // Mettre à jour la liste des travailleurs
            updateTreeWorkersList(this.gameState);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Embauche un habitant pour travailler à la forge
     */
    handleHireForgeWorker() {
        if (this.isGameOver) {
            return;
        }
        
        // Vérifier qu'il n'y a pas déjà un forgeron
        if (this.gameState.forgeWorker !== null) {
            showMessage('Un forgeron est déjà assigné à la forge !');
            return;
        }
        
        // Trouver un villageois disponible
        const availableVillager = this.gameState.villagers.find(v => {
            const isWorking = 
                (this.gameState.mineWorkers && this.gameState.mineWorkers.some(w => w.villagerId === v.id)) ||
                (this.gameState.treeWorkers && this.gameState.treeWorkers.some(w => w.villagerId === v.id)) ||
                (this.gameState.forgeWorker === v.id);
            return !isWorking;
        });
        
        if (!availableVillager) {
            showMessage('Aucun villageois disponible !');
            return;
        }
        
        this.gameState.forgeWorker = availableVillager.id;
        showMessage(`${availableVillager.name} a été embauché comme forgeron !`);
        updateDisplay(this.gameState);
        this.refreshDisplay();
    }

    /**
     * Améliore une arme à la forge
     * @param {number} weaponIndex - Index de l'arme dans l'inventaire
     */
    async handleUpgradeWeapon(weaponIndex) {
        if (this.isGameOver) {
            return;
        }
        
        const { upgradeWeapon } = await import('./inventory.js');
        const result = upgradeWeapon(this.gameState, weaponIndex);
        
        if (result.success) {
            showMessage(result.message);
            updateDisplay(this.gameState);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère la guérison à l'hôpital
     */
    handleHeal() {
        if (this.isGameOver) {
            return;
        }
        const result = handleHeal(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Vire un travailleur de l'arbre fruitier
     * @param {number} villagerId - ID du villageois à virer
     */
    handleFireTreeWorker(villagerId) {
        if (this.isGameOver) {
            return;
        }
        const result = fireTreeWorker(this.gameState, villagerId);
        if (result.success) {
            showMessage(result.message);
            updateDisplay(this.gameState);
            // Mettre à jour la liste des villageois si le panneau est ouvert
            const villagersPanel = getDOMElement('villagersFullscreen');
            if (villagersPanel && villagersPanel.style.display === 'flex') {
                updateVillagersList(this.gameState);
            }
            // Mettre à jour la liste des travailleurs
            updateTreeWorkersList(this.gameState);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Vire un mineur de la mine
     * @param {number} villagerId - ID du villageois à virer
     */
    handleFireMiner(villagerId) {
        if (this.isGameOver) {
            return;
        }
        const result = fireMiner(this.gameState, villagerId);
        if (result.success) {
            showMessage(result.message);
            updateDisplay(this.gameState);
            // Mettre à jour la liste des villageois si le panneau est ouvert
            const villagersPanel = getDOMElement('villagersFullscreen');
            if (villagersPanel && villagersPanel.style.display === 'flex') {
                updateVillagersList(this.gameState);
            }
            // Mettre à jour la liste des mineurs
            updateMineWorkersList(this.gameState);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Affiche le panneau de gestion des habitants
     */
    showVillagersPanel() {
        showVillagersPanel(this.gameState);
    }

    /**
     * Cache le panneau de gestion des habitants
     */
    hideVillagersPanel() {
        hideVillagersPanel();
    }

    /**
     * Affiche la carte (ferme tous les panneaux)
     */
    showMap() {
        // Fermer l'inventaire s'il est ouvert
        closeInventory();
        
        // Fermer le panneau des habitants s'il est ouvert
        const villagersPanel = getDOMElement('villagersFullscreen');
        if (villagersPanel && villagersPanel.style.display === 'flex') {
            hideVillagersPanel();
        }
        
        // S'assurer que les panneaux left et right sont visibles
        const leftPanel = document.querySelector('.left-panel');
        const rightPanel = document.querySelector('.right-panel');
        if (leftPanel) {
            leftPanel.style.display = 'flex';
        }
        if (rightPanel) {
            rightPanel.style.display = 'block';
        }
    }

    /**
     * Gère l'achat d'une épée
     */
    handleBuySword() {
        if (this.isGameOver) return;
        const result = handleBuySword(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère l'achat d'un bouclier
     */
    handleBuyShield() {
        if (this.isGameOver) return;
        const result = handleBuyShield(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère l'achat d'une serpe
     */
    handleBuySerpe() {
        if (this.isGameOver) return;
        const result = handleBuySerpe(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère l'achat d'une pioche
     */
    handleBuyPickaxe() {
        if (this.isGameOver) return;
        const result = handleBuyPickaxe(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère l'achat d'une bouteille d'oxygène
     */
    handleBuyBottle() {
        if (this.isGameOver) return;
        const result = handleBuyBottle(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère l'équipement d'une arme
     * @param {string} weapon - Type d'arme
     */
    handleEquipWeapon(weapon) {
        const result = handleEquipWeapon(this.gameState, weapon);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        }
    }

    /**
     * Gère le retrait d'une arme
     */
    handleUnequipWeapon() {
        const result = handleUnequipWeapon(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        }
    }

    /**
     * Gère l'équipement d'un bouclier
     * @param {string} shield - Type de bouclier
     */
    handleEquipShield(shield) {
        const result = handleEquipShield(this.gameState, shield);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        }
    }

    /**
     * Gère le retrait d'un bouclier
     */
    handleUnequipShield() {
        const result = handleUnequipShield(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        }
    }

    /**
     * Gère l'équipement d'une bouteille
     */
    handleEquipBottle(bottle) {
        if (this.isGameOver) return;
        const result = handleEquipBottle(this.gameState, bottle);
        if (result.success) {
            showMessage(result.message);
            // Mettre à jour le timer si nécessaire
            const maxDuration = getMaxTimerDuration(this.gameState);
            if (this.timeRemaining < maxDuration) {
                this.timeRemaining = maxDuration;
            }
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère le retrait d'une bouteille
     */
    handleUnequipBottle() {
        if (this.isGameOver) return;
        const result = handleUnequipBottle(this.gameState);
        if (result.success) {
            showMessage(result.message);
            // Ajuster le timer si nécessaire
            const maxDuration = getMaxTimerDuration(this.gameState);
            if (this.timeRemaining > maxDuration) {
                this.timeRemaining = maxDuration;
            }
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère l'achat d'une lampe torche
     */
    handleBuyTorch() {
        if (this.isGameOver) return;
        const result = handleBuyTorch(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère l'équipement d'une lampe torche
     */
    handleEquipTorch(torch) {
        if (this.isGameOver) return;
        const result = handleEquipTorch(this.gameState, torch);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère le retrait d'une lampe torche
     */
    handleUnequipTorch() {
        if (this.isGameOver) return;
        const result = handleUnequipTorch(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère l'achat d'un GPS
     */
    handleBuyGPS() {
        if (this.isGameOver) return;
        const result = handleBuyGPS(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère l'équipement d'un GPS
     */
    handleEquipGPS(gps) {
        if (this.isGameOver) return;
        const result = handleEquipGPS(this.gameState, gps);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Gère le retrait d'un GPS
     */
    handleUnequipGPS() {
        if (this.isGameOver) return;
        const result = handleUnequipGPS(this.gameState);
        if (result.success) {
            showMessage(result.message);
            this.refreshDisplay();
        } else {
            showMessage(result.message);
        }
    }

    /**
     * Démarre un combat avec un monstre
     * @param {Object} monster - Le monstre à combattre
     */
    startCombat(monster) {
        initCombat(this.gameState, monster);
        showCombatInterface();
        updateCombatDisplay(this.gameState, monster);

        // Configurer les boutons de combat
        const attackBtn = getDOMElement('combatAttackBtn');
        const defendBtn = getDOMElement('combatDefendBtn');
        const fleeBtn = getDOMElement('combatFleeBtn');

        if (attackBtn) {
            attackBtn.onclick = () => this.handleCombatAttack();
        }
        if (defendBtn) {
            defendBtn.onclick = () => this.handleCombatDefend();
        }
        if (fleeBtn) {
            fleeBtn.onclick = () => this.handleCombatFlee();
        }
    }

    /**
     * Gère l'attaque dans le combat
     */
    handleCombatAttack() {
        handleCombatAttack(this.gameState, () => this.refreshDisplay());
    }

    /**
     * Gère la défense dans le combat
     */
    handleCombatDefend() {
        handleCombatDefend(this.gameState, () => this.refreshDisplay());
    }

    /**
     * Gère la fuite dans le combat
     */
    handleCombatFlee() {
        handleCombatFlee(this.gameState, () => this.refreshDisplay());
    }

    /**
     * Met à jour l'affichage du jeu
     */
    refreshDisplay() {
        // Vérifier si le joueur est mort
        if (this.gameState.playerHP <= 0 && !this.isGameOver) {
            this.endGame();
            return;
        }

        const mapGrid = getDOMElement('mapGrid');
        if (mapGrid) {
            createMap(mapGrid, this.gameState);
        }
        updateDisplay(this.gameState);
        updateShopVisibility(this.gameState);
        // Mettre à jour la liste des mineurs si on est à la mine
        const minePanel = getDOMElement('minePanel');
        if (minePanel && minePanel.classList.contains('visible')) {
            updateMineWorkersList(this.gameState);
        }
        // Mettre à jour la liste des travailleurs de l'arbre si on est à l'arbre
        const treePanel = getDOMElement('treePanel');
        if (treePanel && treePanel.classList.contains('visible')) {
            updateTreeWorkersList(this.gameState);
        }
    }

    /**
     * Démarre les boucles de jeu
     */
    startGameLoops() {
        // Boucle des travailleurs (mineurs et cueilleurs)
        this.workerInterval = setInterval(() => {
            // Boucle des mineurs
            updateMineWorkers(this.gameState, () => this.refreshDisplay());
            
            // Boucle des travailleurs de l'arbre
            updateTreeWorkers(this.gameState, () => this.refreshDisplay());
        }, CONFIG.UPDATE.WORKER_CHECK);

        // Boucle de déplacement des monstres
        this.scheduleMonsterMove();
    }

    /**
     * Planifie le prochain déplacement des monstres avec un délai aléatoire
     */
    scheduleMonsterMove() {
        if (this.monsterMoveInterval) {
            clearInterval(this.monsterMoveInterval);
        }

        // Vérifier les monstres toutes les secondes pour voir si leur timer individuel est écoulé
        this.monsterMoveInterval = setInterval(() => {
            if (!this.isGameOver && this.gameState) {
                checkAndMoveMonsters(this.gameState);
                this.refreshDisplay();
            }
        }, 1000); // Vérification toutes les secondes
    }

    /**
     * Planifie la génération de monstres par l'Antre des enfers
     */
    scheduleHellgateSpawn() {
        // Vérifier toutes les secondes si un monstre doit être généré
        setInterval(() => {
            if (this.isGameOver || !this.gameState) return;
            
            const now = Date.now();
            if (now >= this.gameState.hellgateNextSpawn) {
                // Générer un monstre aléatoire près de l'antre
                this.spawnHellgateMonster();
                // Programmer le prochain spawn dans 60 secondes
                this.gameState.hellgateNextSpawn = now + 60000;
            }
        }, 1000);
    }
    
    /**
     * Génère un monstre près de l'Antre des enfers
     */
    spawnHellgateMonster() {
        const hellgatePos = this.gameState.hellgatePos;
        const directions = [
            { dx: 0, dy: -1 }, // Haut
            { dx: 0, dy: 1 },  // Bas
            { dx: -1, dy: 0 }, // Gauche
            { dx: 1, dy: 0 }   // Droite
        ];
        
        // Essayer de placer le monstre dans une direction aléatoire
        directions.sort(() => Math.random() - 0.5);
        
        for (const dir of directions) {
            const newX = hellgatePos.x + dir.dx;
            const newY = hellgatePos.y + dir.dy;
            
            // Vérifier si la position est valide et libre
            if (newX >= 0 && newX < CONFIG.MAP_WIDTH && 
                newY >= 0 && newY < CONFIG.MAP_HEIGHT &&
                !hasMonsterAt(newX, newY, this.gameState.monsters)) {
                
                // Vérifier que ce n'est pas une position d'élément de carte
                const isElementPos = 
                    (newX === this.gameState.playerPos.x && newY === this.gameState.playerPos.y) ||
                    (newX === this.gameState.weaponMerchantPos.x && newY === this.gameState.weaponMerchantPos.y) ||
                    (newX === this.gameState.hospitalPos.x && newY === this.gameState.hospitalPos.y) ||
                    (newX === this.gameState.timeRoomPos.x && newY === this.gameState.timeRoomPos.y) ||
                    (newX === this.gameState.wellPos.x && newY === this.gameState.wellPos.y) ||
                    (newX === this.gameState.minePos.x && newY === this.gameState.minePos.y) ||
                    (newX === this.gameState.gulagPos.x && newY === this.gameState.gulagPos.y) ||
                    (newX === this.gameState.treePos.x && newY === this.gameState.treePos.y) ||
                    (newX === this.gameState.shopPos.x && newY === this.gameState.shopPos.y) ||
                    (newX === this.gameState.hellgatePos.x && newY === this.gameState.hellgatePos.y);
                
                if (!isElementPos) {
                    // Incrémenter le compteur de spawn
                    this.gameState.hellgateSpawnCount = (this.gameState.hellgateSpawnCount || 0) + 1;
                    const spawnCount = this.gameState.hellgateSpawnCount;
                    
                    // Créer un monstre aléatoire (goblin ou orc)
                    const monsterTypes = ['goblin', 'orc'];
                    const monsterType = monsterTypes[Math.floor(Math.random() * monsterTypes.length)];
                    
                    // Augmenter les stats progressivement (10% par spawn)
                    const baseHP = CONFIG.COMBAT.MONSTER_HP[monsterType] || CONFIG.COMBAT.MONSTER_HP.goblin;
                    const baseDamage = CONFIG.COMBAT.MONSTER_DAMAGE[monsterType] || CONFIG.COMBAT.BASE_MONSTER_DAMAGE;
                    const multiplier = 1 + (spawnCount * 0.1); // +10% par spawn
                    
                    const enhancedHP = Math.floor(baseHP * multiplier);
                    const enhancedDamage = Math.floor(baseDamage * multiplier);
                    
                    // Créer le monstre avec des stats améliorées
                    const monster = {
                        x: newX,
                        y: newY,
                        type: monsterType,
                        hp: enhancedHP,
                        maxHp: enhancedHP,
                        baseDamage: enhancedDamage, // Stocker les dégâts améliorés
                        nextMoveTime: Date.now() + (10000 + Math.random() * 5000)
                    };
                    
                    this.gameState.monsters.push(monster);
                    
                    showMessage(`🔥 Un monstre renforcé est sorti de l'Antre des enfers ! (${spawnCount}ème spawn)`);
                    this.refreshDisplay();
                    return;
                }
            }
        }
    }

    /**
     * Arrête les boucles de jeu
     */
    stopGameLoops() {
        if (this.workerInterval) {
            clearInterval(this.workerInterval);
        }
        if (this.autoSaveInterval) {
            clearInterval(this.autoSaveInterval);
        }
        if (this.monsterMoveInterval) {
            clearInterval(this.monsterMoveInterval);
        }
        const timerState = {
            timerInterval: this.timerInterval
        };
        stopTimer(timerState);
        this.timerInterval = timerState.timerInterval;
    }

    /**
     * Configure les écouteurs pour l'écran de fin de partie
     */
    setupGameOverListeners() {
        setupGameOverListeners(
            (initials) => this.handleSubmitScore(initials),
            () => this.restartGame()
        );
    }

    /**
     * Gère l'enregistrement du score
     * @param {string} initials - Initiales du joueur
     */
    handleSubmitScore(initials) {
        const finalScore = Math.floor(this.gameState.coins);
        addScore(initials, finalScore);
        displayHighScores();
        showMessage(`Score enregistré : ${initials} - ${finalScore} pièces !`);
    }

    /**
     * Démarre le timer de 60 secondes
     */
    startTimer() {
        const timerState = {
            timeRemaining: this.timeRemaining,
            isGameOver: this.isGameOver,
            timerInterval: this.timerInterval
        };

        startTimer(
            this.gameState,
            timerState,
            (time) => {
                this.timeRemaining = time;
                const maxDuration = getMaxTimerDuration(this.gameState);
                updateTimerDisplay(time, maxDuration);
            },
            () => this.endGame()
        );

        this.timeRemaining = timerState.timeRemaining;
        this.isGameOver = timerState.isGameOver;
        this.timerInterval = timerState.timerInterval;
    }

    /**
     * Termine la partie
     */
    endGame() {
        this.isGameOver = true;
        const timerState = {
            timerInterval: this.timerInterval
        };
        stopTimer(timerState);
        this.timerInterval = timerState.timerInterval;
        this.stopGameLoops();
        const finalScore = Math.floor(this.gameState.coins);
        showGameOverScreen(finalScore);
    }

    /**
     * Redémarre le jeu
     */
    restartGame() {
        // Arrêter tous les intervalles
        this.stopGameLoops();
        
        // Réinitialiser l'état de combat s'il y en a un
        if (getCombatState()) {
            resetCombat();
            hideCombatInterface();
        }
        
        // Fermer l'inventaire s'il est ouvert
        closeInventory();
        
        // Réinitialiser complètement l'état du jeu
        this.gameState = validateGameState(null, getInitialGameState());
        this.timeRemaining = getMaxTimerDuration(this.gameState);
        this.isGameOver = false;
        this.isFishingCooldown = false;
        this.isMiningCooldown = false;
        this.isTreeCooldown = false;
        this.gameState.mineWorkers = [];
        this.gameState.treeWorkers = [];
        this.gameState.treeFoodRemaining = CONFIG.TREE.MAX_FOOD;
        
        // Réactiver les boutons
        const clickBtn = getDOMElement('clickBtn');
        const cooldownBar = document.getElementById('cooldownBar');
        if (clickBtn) {
            clickBtn.disabled = false;
            clickBtn.classList.remove('cooldown-active');
            if (cooldownBar) {
                cooldownBar.style.width = '0%';
            }
        }
        const mineBtn = getDOMElement('mineBtn');
        if (mineBtn) {
            mineBtn.disabled = false;
            mineBtn.classList.remove('cooldown-active');
        }

        // Réinitialiser l'affichage
        this.refreshDisplay();
        hideGameOverScreen();
        this.startGameLoops();
        this.startTimer();
        
        // Afficher un message de bienvenue
        showMessage('🎮 Nouvelle partie commencée !');
    }
}

// Initialisation du jeu au chargement de la page
let game = null;

document.addEventListener('DOMContentLoaded', () => {
    game = new Game();
    // Exposer l'instance pour les callbacks
    window.gameInstance = game;
    game.init();
});
