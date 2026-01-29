/**
 * Module de gestion des scores
 * Gère la sauvegarde et l'affichage des meilleurs scores
 */

const SCORES_COOKIE = 'clickaddict_scores';
const MAX_SCORES = 10;

/**
 * Charge les scores depuis les cookies
 * @returns {Array} Liste des scores
 */
export function loadScores() {
    try {
        const cookie = document.cookie
            .split('; ')
            .find(row => row.startsWith(SCORES_COOKIE + '='));
        
        if (cookie) {
            const value = decodeURIComponent(cookie.split('=')[1]);
            return JSON.parse(value);
        }
    } catch (error) {
        console.error('Erreur lors du chargement des scores:', error);
    }
    return [];
}

/**
 * Sauvegarde les scores dans les cookies
 * @param {Array} scores - Liste des scores
 */
export function saveScores(scores) {
    try {
        const serialized = JSON.stringify(scores);
        const expires = new Date();
        expires.setTime(expires.getTime() + (365 * 24 * 60 * 60 * 1000)); // 1 an
        document.cookie = `${SCORES_COOKIE}=${encodeURIComponent(serialized)};expires=${expires.toUTCString()};path=/`;
    } catch (error) {
        console.error('Erreur lors de la sauvegarde des scores:', error);
    }
}

/**
 * Ajoute un nouveau score
 * @param {string} initials - Initiales du joueur
 * @param {number} score - Score (nombre de pièces)
 * @returns {boolean} True si le score est dans le top 10
 */
export function addScore(initials, score) {
    const scores = loadScores();
    
    // Ajouter le nouveau score
    scores.push({
        initials: initials.toUpperCase().substring(0, 3),
        score: score,
        date: new Date().toISOString()
    });
    
    // Trier par score décroissant
    scores.sort((a, b) => b.score - a.score);
    
    // Garder seulement les 10 meilleurs
    const topScores = scores.slice(0, MAX_SCORES);
    
    // Sauvegarder
    saveScores(topScores);
    
    // Vérifier si le score est dans le top 10
    return topScores.some(s => s.initials === initials.toUpperCase().substring(0, 3) && s.score === score);
}

/**
 * Récupère les meilleurs scores
 * @returns {Array} Liste des meilleurs scores
 */
export function getHighScores() {
    return loadScores();
}
