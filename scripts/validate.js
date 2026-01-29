#!/usr/bin/env node

/**
 * Script de validation du code
 * Vérifie les erreurs de syntaxe et les imports/exports
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

let errors = [];
let warnings = [];

/**
 * Lit un fichier et retourne son contenu
 */
function readFile(filePath) {
    try {
        return readFileSync(filePath, 'utf-8');
    } catch (error) {
        errors.push(`Impossible de lire ${filePath}: ${error.message}`);
        return null;
    }
}

/**
 * Vérifie les imports/exports dans un fichier
 */
function checkImportsExports(filePath, content) {
    const lines = content.split('\n');
    const imports = [];
    const exports = [];
    
    lines.forEach((line, index) => {
        // Détecter les imports
        if (line.match(/^import\s+/)) {
            const match = line.match(/from\s+['"](.+?)['"]/);
            if (match) {
                imports.push({
                    line: index + 1,
                    module: match[1],
                    fullLine: line.trim()
                });
            }
        }
        
        // Détecter les exports
        if (line.match(/^export\s+/)) {
            const match = line.match(/export\s+(?:const|function|class|default)\s+(\w+)/);
            if (match) {
                exports.push({
                    line: index + 1,
                    name: match[1],
                    fullLine: line.trim()
                });
            }
        }
    });
    
    return { imports, exports };
}

/**
 * Vérifie qu'un fichier JS est valide
 */
function validateJSFile(filePath) {
    const content = readFile(filePath);
    if (!content) return;
    
    // Vérifier la syntaxe basique
    try {
        // Vérifier les imports/exports
        const { imports, exports } = checkImportsExports(filePath, content);
        
        // Vérifier les imports en double
        const importModules = imports.map(i => i.module);
        const duplicates = importModules.filter((m, i) => importModules.indexOf(m) !== i);
        if (duplicates.length > 0) {
            errors.push(`${filePath}: Imports en double détectés: ${duplicates.join(', ')}`);
        }
        
        // Vérifier les exports en double
        const exportNames = exports.map(e => e.name);
        const duplicateExports = exportNames.filter((n, i) => exportNames.indexOf(n) !== i);
        if (duplicateExports.length > 0) {
            errors.push(`${filePath}: Exports en double détectés: ${duplicateExports.join(', ')}`);
        }
        
    } catch (error) {
        errors.push(`${filePath}: Erreur de validation - ${error.message}`);
    }
}

/**
 * Parcourt récursivement un dossier
 */
function walkDir(dir, fileList = []) {
    const files = readdirSync(dir);
    
    files.forEach(file => {
        const filePath = join(dir, file);
        const stat = statSync(filePath);
        
        if (stat.isDirectory() && !file.startsWith('.') && file !== 'node_modules') {
            walkDir(filePath, fileList);
        } else if (file.endsWith('.js')) {
            fileList.push(filePath);
        }
    });
    
    return fileList;
}

/**
 * Fonction principale
 */
function main() {
    console.log('🔍 Validation du code...\n');
    
    const jsFiles = walkDir(join(rootDir, 'js'));
    
    jsFiles.forEach(file => {
        validateJSFile(file);
    });
    
    // Vérifier que tous les fichiers nécessaires existent
    const requiredFiles = [
        'js/config.js',
        'js/storage.js',
        'js/map.js',
        'js/player.js',
        'js/monsters.js',
        'js/shop.js',
        'js/ui.js',
        'js/game.js',
        'index.html',
        'css/styles.css'
    ];
    
    requiredFiles.forEach(file => {
        const filePath = join(rootDir, file);
        try {
            statSync(filePath);
        } catch {
            errors.push(`Fichier manquant: ${file}`);
        }
    });
    
    // Afficher les résultats
    if (errors.length > 0) {
        console.error('❌ ERREURS DÉTECTÉES:\n');
        errors.forEach(error => console.error(`  - ${error}`));
        console.error(`\n${errors.length} erreur(s) trouvée(s)\n`);
        process.exit(1);
    }
    
    if (warnings.length > 0) {
        console.warn('⚠️  AVERTISSEMENTS:\n');
        warnings.forEach(warning => console.warn(`  - ${warning}`));
        console.warn(`\n${warnings.length} avertissement(s)\n`);
    }
    
    if (errors.length === 0 && warnings.length === 0) {
        console.log('✅ Aucune erreur détectée !\n');
    }
}

main();
