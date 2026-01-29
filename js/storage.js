/**
 * Module de gestion de la sauvegarde
 * Gère toutes les opérations liées aux cookies et à la persistance
 */

import { CONFIG } from './config.js';

const COOKIE_NAME = 'clickaddict_save';

/**
 * Définit un cookie
 * @param {string} name - Nom du cookie
 * @param {string} value - Valeur du cookie
 * @param {number} days - Nombre de jours avant expiration
 */
function setCookie(name, value, days) {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
}

/**
 * Récupère un cookie
 * @param {string} name - Nom du cookie
 * @returns {string|null} Valeur du cookie ou null
 */
function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

/**
 * Sauvegarde l'état du jeu
 * @param {Object} gameState - État du jeu à sauvegarder
 */
export function saveGame(gameState) {
    try {
        const serialized = JSON.stringify(gameState);
        setCookie(COOKIE_NAME, serialized, CONFIG.SAVE.COOKIE_EXPIRY_DAYS);
    } catch (error) {
        console.error('Erreur lors de la sauvegarde:', error);
    }
}

/**
 * Charge l'état du jeu depuis les cookies
 * @returns {Object|null} État du jeu chargé ou null
 */
export function loadGame() {
    const save = getCookie(COOKIE_NAME);
    if (!save) {
        return null;
    }

    try {
        return JSON.parse(save);
    } catch (error) {
        console.error('Erreur lors du chargement de la sauvegarde:', error);
        return null;
    }
}

/**
 * Valide et normalise l'état du jeu chargé
 * @param {Object} loadedState - État chargé
 * @param {Object} defaultState - État par défaut
 * @returns {Object} État validé et normalisé
 */
export function validateGameState(loadedState, defaultState) {
    if (!loadedState) {
        return defaultState;
    }

    // Fusionner avec l'état par défaut pour s'assurer que toutes les propriétés existent
    const validated = { ...defaultState, ...loadedState };

    // Valider les positions
    if (!validated.playerPos || typeof validated.playerPos.x !== 'number') {
        validated.playerPos = { ...CONFIG.POSITIONS.PLAYER };
    }
    if (!validated.weaponMerchantPos || typeof validated.weaponMerchantPos.x !== 'number') {
        validated.weaponMerchantPos = { ...CONFIG.POSITIONS.WEAPON_MERCHANT };
    }
    if (!validated.hospitalPos || typeof validated.hospitalPos.x !== 'number') {
        validated.hospitalPos = { ...CONFIG.POSITIONS.HOSPITAL };
    }
    if (!validated.timeRoomPos || typeof validated.timeRoomPos.x !== 'number') {
        validated.timeRoomPos = { ...CONFIG.POSITIONS.TIME_ROOM };
    }
    if (!validated.wellPos || typeof validated.wellPos.x !== 'number') {
        validated.wellPos = { ...CONFIG.POSITIONS.WELL };
    }
    if (!validated.minePos || typeof validated.minePos.x !== 'number') {
        validated.minePos = { ...CONFIG.POSITIONS.MINE };
    }
    if (typeof validated.mineCoinsRemaining !== 'number' || validated.mineCoinsRemaining < 0) {
        validated.mineCoinsRemaining = CONFIG.MINE ? CONFIG.MINE.MAX_COINS : 200;
    }
    if (typeof validated.wellCoinsRemaining !== 'number' || validated.wellCoinsRemaining < 0) {
        validated.wellCoinsRemaining = CONFIG.WELL ? CONFIG.WELL.MAX_COINS : 100;
    }
    // Valider les nouvelles mines
    if (!validated.mine2Pos || typeof validated.mine2Pos.x !== 'number') {
        validated.mine2Pos = null;
    }
    if (typeof validated.mine2CoinsRemaining !== 'number' || validated.mine2CoinsRemaining < 0) {
        validated.mine2CoinsRemaining = CONFIG.MINE.MAX_COINS;
    }
    if (!Array.isArray(validated.mine2Workers)) {
        validated.mine2Workers = [];
    }
    if (!validated.mine3Pos || typeof validated.mine3Pos.x !== 'number') {
        validated.mine3Pos = null;
    }
    if (typeof validated.mine3CoinsRemaining !== 'number' || validated.mine3CoinsRemaining < 0) {
        validated.mine3CoinsRemaining = CONFIG.MINE.MAX_COINS;
    }
    if (!Array.isArray(validated.mine3Workers)) {
        validated.mine3Workers = [];
    }
    // Valider les nouveaux arbres
    if (!validated.tree2Pos || typeof validated.tree2Pos.x !== 'number') {
        validated.tree2Pos = null;
    }
    if (typeof validated.tree2FoodRemaining !== 'number' || validated.tree2FoodRemaining < 0) {
        validated.tree2FoodRemaining = CONFIG.TREE.MAX_FOOD;
    }
    if (!Array.isArray(validated.tree2Workers)) {
        validated.tree2Workers = [];
    }
    if (!validated.tree3Pos || typeof validated.tree3Pos.x !== 'number') {
        validated.tree3Pos = null;
    }
    if (typeof validated.tree3FoodRemaining !== 'number' || validated.tree3FoodRemaining < 0) {
        validated.tree3FoodRemaining = CONFIG.TREE.MAX_FOOD;
    }
    if (!Array.isArray(validated.tree3Workers)) {
        validated.tree3Workers = [];
    }
    if (!validated.tree4Pos || typeof validated.tree4Pos.x !== 'number') {
        validated.tree4Pos = null;
    }
    if (typeof validated.tree4FoodRemaining !== 'number' || validated.tree4FoodRemaining < 0) {
        validated.tree4FoodRemaining = CONFIG.TREE.MAX_FOOD;
    }
    if (!Array.isArray(validated.tree4Workers)) {
        validated.tree4Workers = [];
    }
    if (!validated.tree5Pos || typeof validated.tree5Pos.x !== 'number') {
        validated.tree5Pos = null;
    }
    if (typeof validated.tree5FoodRemaining !== 'number' || validated.tree5FoodRemaining < 0) {
        validated.tree5FoodRemaining = CONFIG.TREE.MAX_FOOD;
    }
    if (!Array.isArray(validated.tree5Workers)) {
        validated.tree5Workers = [];
    }
    if (!validated.gulagPos || typeof validated.gulagPos.x !== 'number') {
        validated.gulagPos = { ...CONFIG.POSITIONS.GULAG };
    }
    if (!validated.shopPos || typeof validated.shopPos.x !== 'number') {
        validated.shopPos = { ...CONFIG.POSITIONS.SHOP };
    }
    if (!Array.isArray(validated.villagers)) {
        validated.villagers = [];
    }
    // Valider les compétences des villageois
    validated.villagers = validated.villagers.map(villager => {
        if (!villager.skills || typeof villager.skills !== 'object') {
            villager.skills = { miner: 1, cueillir: 1 };
        }
        if (typeof villager.skills.miner !== 'number' || villager.skills.miner < 1) {
            villager.skills.miner = 1;
        }
        if (typeof villager.skills.cueillir !== 'number' || villager.skills.cueillir < 1) {
            villager.skills.cueillir = 1;
        }
        return villager;
    });
    if (!Array.isArray(validated.mineWorkers)) {
        validated.mineWorkers = [];
    }
    if (!validated.treePos || typeof validated.treePos.x !== 'number') {
        validated.treePos = { ...CONFIG.POSITIONS.TREE };
    }
    if (typeof validated.treeFoodRemaining !== 'number' || validated.treeFoodRemaining < 0) {
        validated.treeFoodRemaining = CONFIG.TREE.MAX_FOOD;
    }
    if (!Array.isArray(validated.treeWorkers)) {
        validated.treeWorkers = [];
    }

    // Valider les tableaux
    if (!Array.isArray(validated.monsters)) {
        validated.monsters = [...CONFIG.INITIAL_MONSTERS];
    }

    // Valider les armes
    if (!validated.weapons || typeof validated.weapons !== 'object') {
        validated.weapons = { sword: false, shield: false };
    }

    // Valider les valeurs numériques
    if (typeof validated.coins !== 'number' || validated.coins < 0) {
        validated.coins = 0;
    }
    if (typeof validated.food !== 'number' || validated.food < 0) {
        validated.food = 0;
    }
    if (typeof validated.clickPower !== 'number' || validated.clickPower < 1) {
        validated.clickPower = 1;
    }
    if (typeof validated.totalClicks !== 'number' || validated.totalClicks < 0) {
        validated.totalClicks = 0;
    }
    if (typeof validated.totalCoinsGenerated !== 'number' || validated.totalCoinsGenerated < 0) {
        validated.totalCoinsGenerated = 0;
    }

    // Valider l'inventaire
    if (!validated.inventory || typeof validated.inventory !== 'object') {
        validated.inventory = {
            weapons: [],
            shields: [],
            tools: []
        };
    }
    if (!Array.isArray(validated.inventory.weapons)) {
        validated.inventory.weapons = [];
    }
    if (!Array.isArray(validated.inventory.shields)) {
        validated.inventory.shields = [];
    }
    if (!Array.isArray(validated.inventory.tools)) {
        validated.inventory.tools = [];
    }

    // Valider l'équipement
    if (validated.equippedWeapon && !validated.inventory.weapons.includes(validated.equippedWeapon)) {
        validated.equippedWeapon = null;
    }
    if (validated.equippedShield && !validated.inventory.shields.includes(validated.equippedShield)) {
        validated.equippedShield = null;
    }

    // Valider la vie du joueur
    if (typeof validated.playerHP !== 'number' || validated.playerHP < 0) {
        validated.playerHP = CONFIG.PLAYER.STARTING_HP;
    }
    if (typeof validated.playerMaxHP !== 'number' || validated.playerMaxHP < 1) {
        validated.playerMaxHP = CONFIG.PLAYER.MAX_HP;
    }

    return validated;
}
