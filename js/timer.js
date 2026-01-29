/**
 * Module de gestion du timer
 * Gère le compte à rebours et la fin de partie
 */

import { CONFIG } from './config.js';
import { isAtTimeRoom } from './player.js';
import { getDOMElement, showGameOverScreen } from './ui.js';
import { getMaxTimerDuration } from './inventory.js';

/**
 * Démarre le timer (oxygène)
 * @param {Object} gameState - État du jeu
 * @param {Object} timerState - État du timer { timeRemaining, isGameOver, timerInterval }
 * @param {Function} updateTimerDisplay - Fonction pour mettre à jour l'affichage
 * @param {Function} endGame - Fonction appelée à la fin du timer
 */
export function startTimer(gameState, timerState, updateTimerDisplay, endGame) {
    const maxDuration = getMaxTimerDuration(gameState);
    timerState.timeRemaining = maxDuration;
    timerState.isGameOver = false;
    updateTimerDisplay(timerState.timeRemaining, maxDuration);

    timerState.timerInterval = setInterval(() => {
        const currentMaxDuration = getMaxTimerDuration(gameState);
        // Vérifier si le joueur est dans la salle du temps
        if (isAtTimeRoom(gameState)) {
            // Dans la salle du temps : ajouter 2 secondes par seconde
            timerState.timeRemaining = Math.min(currentMaxDuration, timerState.timeRemaining + 2);
        } else {
            // Normalement : perdre 1 seconde par seconde
            timerState.timeRemaining--;
        }
        
        updateTimerDisplay(timerState.timeRemaining, currentMaxDuration);

        if (timerState.timeRemaining <= 0) {
            endGame();
        }
    }, 1000);
}

/**
 * Arrête le timer
 * @param {Object} timerState - État du timer
 */
export function stopTimer(timerState) {
    if (timerState.timerInterval) {
        clearInterval(timerState.timerInterval);
        timerState.timerInterval = null;
    }
}

/**
 * Met à jour l'affichage du timer
 * @param {number} timeRemaining - Temps restant en secondes
 * @param {number} maxDuration - Durée maximale du timer
 */
export function updateTimerDisplay(timeRemaining, maxDuration) {
    const timerText = getDOMElement('timerText');
    if (timerText) {
        timerText.textContent = timeRemaining;
        // Les couleurs sont gérées par les classes CSS sur timer-display
    }

    // Mettre à jour les classes CSS selon le pourcentage d'oxygène
    if (maxDuration) {
        const percentage = (timeRemaining / maxDuration) * 100;
        
        // Déterminer la classe à appliquer
        let oxygenClass = '';
        if (percentage < 10) {
            oxygenClass = 'oxygen-critical';
        } else if (percentage < 30) {
            oxygenClass = 'oxygen-low';
        }
        
        // Appliquer aux éléments concernés
        const elementsToUpdate = [
            document.querySelector('.game-container'),
            document.querySelector('.timer-display'),
            document.querySelector('.world-map')
        ];
        
        elementsToUpdate.forEach(element => {
            if (element) {
                element.classList.remove('oxygen-low', 'oxygen-critical');
                if (oxygenClass) {
                    element.classList.add(oxygenClass);
                }
            }
        });
    }
}
