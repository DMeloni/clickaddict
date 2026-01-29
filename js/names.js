/**
 * Module de gestion des prénoms
 * Fournit des prénoms aléatoires depuis le fichier JSON
 */

// Charger les prénoms depuis le fichier JSON
let prenomsUniques = null;

/**
 * Charge les prénoms depuis le fichier JSON
 * @returns {Promise<Array<string>>} Liste des prénoms uniques
 */
async function loadPrenoms() {
    if (prenomsUniques) {
        return prenomsUniques;
    }

    try {
        const response = await fetch('data/prenoms.json');
        if (!response.ok) {
            throw new Error(`Erreur de chargement: ${response.status}`);
        }
        const data = await response.json();
        
        // Extraire tous les prénoms uniques
        const prenomsSet = new Set();
        data.forEach(entry => {
            if (entry.prenom) {
                prenomsSet.add(entry.prenom);
            }
        });
        
        prenomsUniques = Array.from(prenomsSet);
        return prenomsUniques;
    } catch (error) {
        console.error('Erreur lors du chargement des prénoms:', error);
        // Retourner une liste de prénoms par défaut en cas d'erreur
        prenomsUniques = ['Habitant'];
        return prenomsUniques;
    }
}

/**
 * Génère un prénom aléatoire
 * @returns {Promise<string>} Un prénom aléatoire
 */
export async function getRandomName() {
    const prenoms = await loadPrenoms();
    if (prenoms.length === 0) {
        return 'Habitant';
    }
    const randomIndex = Math.floor(Math.random() * prenoms.length);
    return prenoms[randomIndex];
}

/**
 * Précharge les prénoms (optionnel, pour éviter le délai au premier recrutement)
 */
export async function preloadNames() {
    await loadPrenoms();
}
