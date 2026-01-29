
/**
 * Module de gestion de la carte
 * Gère l'affichage et la logique de la carte du monde
 */

import { CONFIG } from './config.js';

/**
 * Crée la carte du monde
 * @param {HTMLElement} mapGrid - Élément DOM pour la grille
 * @param {Object} gameState - État du jeu
 */
export function createMap(mapGrid, gameState) {
    if (!mapGrid) {
        console.error('mapGrid element not found');
        return;
    }
    
    mapGrid.innerHTML = '';
    mapGrid.style.display = 'grid';
    mapGrid.style.gridTemplateColumns = `repeat(${CONFIG.MAP_WIDTH}, 18px)`;
    mapGrid.style.gridTemplateRows = `repeat(${CONFIG.MAP_HEIGHT}, 18px)`;
    mapGrid.style.gap = '1px';

    for (let y = 0; y < CONFIG.MAP_HEIGHT; y++) {
        for (let x = 0; x < CONFIG.MAP_WIDTH; x++) {
            const cell = createMapCell(x, y, gameState);
            // Positionner explicitement la cellule dans la grille
            // +1 car grid-column et grid-row sont 1-indexed
            cell.style.gridColumn = `${x + 1}`;
            cell.style.gridRow = `${y + 1}`;
            mapGrid.appendChild(cell);
        }
    }
}

/**
 * Vérifie si une case est visible (fog of war)
 * @param {number} x - Coordonnée X
 * @param {number} y - Coordonnée Y
 * @param {Object} gameState - État du jeu
 * @returns {boolean} true si la case est visible
 */
function isVisible(x, y, gameState) {
    // La salle du temps est toujours visible
    if (x === gameState.timeRoomPos.x && y === gameState.timeRoomPos.y) {
        return true;
    }

    // Vérifier si la case est visible depuis le joueur
    // Distance 2 si lampe torche équipée, sinon distance 1
    const visionDistance = gameState.equippedTorch === 'torch' ? 2 : 1;
    const playerDistance = Math.abs(x - gameState.playerPos.x) + Math.abs(y - gameState.playerPos.y);
    if (playerDistance <= visionDistance) {
        return true;
    }

    // Vérifier si la case est adjacente à un villageois (distance 1)
    // Les villageois révèlent les cases autour des lieux où ils travaillent
    const villagerPositions = [];
    
    // Vérifier les mineurs
    if (Array.isArray(gameState.mineWorkers) && gameState.mineWorkers.length > 0) {
        villagerPositions.push(gameState.minePos);
    }
    if (Array.isArray(gameState.mine2Workers) && gameState.mine2Workers.length > 0) {
        villagerPositions.push(gameState.mine2Pos);
    }
    if (Array.isArray(gameState.mine3Workers) && gameState.mine3Workers.length > 0) {
        villagerPositions.push(gameState.mine3Pos);
    }
    
    // Vérifier les travailleurs de l'arbre
    if (Array.isArray(gameState.treeWorkers) && gameState.treeWorkers.length > 0) {
        villagerPositions.push(gameState.treePos);
    }
    if (Array.isArray(gameState.tree2Workers) && gameState.tree2Workers.length > 0) {
        villagerPositions.push(gameState.tree2Pos);
    }
    if (Array.isArray(gameState.tree3Workers) && gameState.tree3Workers.length > 0) {
        villagerPositions.push(gameState.tree3Pos);
    }
    if (Array.isArray(gameState.tree4Workers) && gameState.tree4Workers.length > 0) {
        villagerPositions.push(gameState.tree4Pos);
    }
    if (Array.isArray(gameState.tree5Workers) && gameState.tree5Workers.length > 0) {
        villagerPositions.push(gameState.tree5Pos);
    }
    
    // Vérifier le forgeron
    if (gameState.forgeWorker !== null && gameState.forgePos) {
        villagerPositions.push(gameState.forgePos);
    }
    
    // Vérifier les villageois non assignés (au goulag)
    if (Array.isArray(gameState.villagers) && gameState.villagers.length > 0) {
        // Compter les villageois qui ne travaillent pas
        const workingVillagerIds = new Set();
        if (Array.isArray(gameState.mineWorkers)) {
            gameState.mineWorkers.forEach(w => workingVillagerIds.add(w.villagerId));
        }
        if (Array.isArray(gameState.treeWorkers)) {
            gameState.treeWorkers.forEach(w => workingVillagerIds.add(w.villagerId));
        }
        if (gameState.forgeWorker !== null) {
            workingVillagerIds.add(gameState.forgeWorker);
        }
        
        // Si un villageois n'est pas assigné, il est au goulag
        const hasUnassignedVillager = gameState.villagers.some(v => !workingVillagerIds.has(v.id));
        if (hasUnassignedVillager) {
            villagerPositions.push(gameState.gulagPos);
        }
    }
    
    // Vérifier la distance à chaque position de villageois
    for (const pos of villagerPositions) {
        const distance = Math.abs(x - pos.x) + Math.abs(y - pos.y);
        if (distance <= 1) {
            return true;
        }
    }

    return false;
}

/**
 * Crée une cellule de la carte
 * @param {number} x - Coordonnée X
 * @param {number} y - Coordonnée Y
 * @param {Object} gameState - État du jeu
 * @returns {HTMLElement} Cellule créée
 */
function createMapCell(x, y, gameState) {
    const cell = document.createElement('div');
    cell.className = 'map-cell';
    cell.dataset.x = x;
    cell.dataset.y = y;

    // Appliquer le fog of war
    const visible = isVisible(x, y, gameState);
    if (!visible) {
        cell.className += ' fog';
        // Ne pas afficher le contenu si c'est dans le fog
        cell.textContent = ' ';
        return cell;
    }

    // Déterminer le type de cellule
    if (x === gameState.playerPos.x && y === gameState.playerPos.y) {
        cell.className += ' player';
        cell.textContent = '🧙';
    } else if (x === gameState.weaponMerchantPos.x && y === gameState.weaponMerchantPos.y) {
        cell.className += ' weapon-merchant';
        cell.textContent = '⚔️';
    } else if (x === gameState.hospitalPos.x && y === gameState.hospitalPos.y) {
        cell.className += ' hospital';
        cell.textContent = '🏥';
    } else if (x === gameState.timeRoomPos.x && y === gameState.timeRoomPos.y) {
        cell.className += ' time-room';
        cell.textContent = '⏰';
    } else if (x === gameState.wellPos.x && y === gameState.wellPos.y) {
        cell.className += ' well';
        cell.textContent = '🪣';
    } else if (x === gameState.minePos.x && y === gameState.minePos.y) {
        cell.className += ' mine';
        cell.textContent = '⛏️';
    } else if (gameState.mine2Pos && x === gameState.mine2Pos.x && y === gameState.mine2Pos.y) {
        cell.className += ' mine';
        cell.textContent = '⛏️';
    } else if (gameState.mine3Pos && x === gameState.mine3Pos.x && y === gameState.mine3Pos.y) {
        cell.className += ' mine';
        cell.textContent = '⛏️';
    } else if (x === gameState.gulagPos.x && y === gameState.gulagPos.y) {
        cell.className += ' gulag';
        cell.textContent = '🏛️';
    } else if (x === gameState.treePos.x && y === gameState.treePos.y) {
        cell.className += ' tree';
        cell.textContent = '🌳';
    } else if (gameState.tree2Pos && x === gameState.tree2Pos.x && y === gameState.tree2Pos.y) {
        cell.className += ' tree';
        cell.textContent = '🌳';
    } else if (gameState.tree3Pos && x === gameState.tree3Pos.x && y === gameState.tree3Pos.y) {
        cell.className += ' tree';
        cell.textContent = '🌳';
    } else if (gameState.tree4Pos && x === gameState.tree4Pos.x && y === gameState.tree4Pos.y) {
        cell.className += ' tree';
        cell.textContent = '🌳';
    } else if (gameState.tree5Pos && x === gameState.tree5Pos.x && y === gameState.tree5Pos.y) {
        cell.className += ' tree';
        cell.textContent = '🌳';
    } else if (x === gameState.shopPos.x && y === gameState.shopPos.y) {
        cell.className += ' shop-map';
        cell.textContent = '🏪';
    } else if (x === gameState.hellgatePos.x && y === gameState.hellgatePos.y) {
        cell.className += ' hellgate';
        cell.textContent = '🔥';
    } else if (gameState.forgePos && x === gameState.forgePos.x && y === gameState.forgePos.y) {
        cell.className += ' forge-map';
        cell.textContent = '⚒️';
    } else if (gameState.obstacles && gameState.obstacles.some(obs => obs.x === x && obs.y === y)) {
        cell.className += ' obstacle';
        cell.textContent = '█';
    } else if (hasMonsterAtPosition(x, y, gameState.monsters)) {
        const monster = getMonsterAtPosition(x, y, gameState.monsters);
        cell.className += ' monster';
        cell.textContent = monster.type === 'orc' ? '👹' : '👺';
    } else if (isPath(x, y, gameState)) {
        cell.className += ' path';
        cell.textContent = '';
    } else {
        cell.className += ' grass';
        cell.textContent = '';
    }

    return cell;
}

/**
 * Vérifie si un monstre est présent à une position (fonction interne)
 * @param {number} x - Coordonnée X
 * @param {number} y - Coordonnée Y
 * @param {Array} monsters - Liste des monstres
 * @returns {boolean}
 */
function hasMonsterAtPosition(x, y, monsters) {
    return monsters.some(m => m.x === x && m.y === y);
}

/**
 * Récupère le monstre à une position (fonction interne)
 * @param {number} x - Coordonnée X
 * @param {number} y - Coordonnée Y
 * @param {Array} monsters - Liste des monstres
 * @returns {Object|undefined} Monstre trouvé
 */
function getMonsterAtPosition(x, y, monsters) {
    return monsters.find(m => m.x === x && m.y === y);
}

/**
 * Vérifie si un monstre est présent à une position (export pour player.js)
 * @param {number} x - Coordonnée X
 * @param {number} y - Coordonnée Y
 * @param {Array} monsters - Liste des monstres
 * @returns {boolean}
 */
export function isMonsterAt(x, y, monsters) {
    return hasMonsterAtPosition(x, y, monsters);
}

/**
 * Récupère le monstre à une position (export pour player.js)
 * @param {number} x - Coordonnée X
 * @param {number} y - Coordonnée Y
 * @param {Array} monsters - Liste des monstres
 * @returns {Object|undefined} Monstre trouvé
 */
export function getMonsterAt(x, y, monsters) {
    return getMonsterAtPosition(x, y, monsters);
}

/**
 * Vérifie si une position est un chemin
 * @param {number} x - Coordonnée X
 * @param {number} y - Coordonnée Y
 * @param {Object} gameState - État du jeu
 * @returns {boolean}
 */
function isPath(x, y, gameState) {
    const points = [
        gameState.playerPos,
        gameState.weaponMerchantPos,
        gameState.hospitalPos,
        gameState.timeRoomPos,
        gameState.wellPos,
        gameState.minePos,
        gameState.mine2Pos,
        gameState.mine3Pos,
        gameState.gulagPos,
        gameState.treePos,
        gameState.tree2Pos,
        gameState.tree3Pos,
        gameState.tree4Pos,
        gameState.tree5Pos,
        gameState.shopPos,
        gameState.hellgatePos,
        gameState.forgePos
    ].filter(pos => pos); // Filtrer les positions undefined

    // Créer des chemins entre les points d'intérêt
    for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
            const p1 = points[i];
            const p2 = points[j];

            // Chemin horizontal
            if (y === p1.y && y === p2.y &&
                x >= Math.min(p1.x, p2.x) && x <= Math.max(p1.x, p2.x)) {
                return true;
            }

            // Chemin vertical
            if (x === p1.x && x === p2.x &&
                y >= Math.min(p1.y, p2.y) && y <= Math.max(p1.y, p2.y)) {
                return true;
            }
        }
    }

    return false;
}

/**
 * Vérifie si une position est valide sur la carte
 * @param {number} x - Coordonnée X
 * @param {number} y - Coordonnée Y
 * @returns {boolean}
 */
export function isValidPosition(x, y) {
    return x >= 0 && x < CONFIG.MAP_WIDTH && y >= 0 && y < CONFIG.MAP_HEIGHT;
}
