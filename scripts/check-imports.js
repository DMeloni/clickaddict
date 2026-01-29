#!/usr/bin/env node

/**
 * Script de vérification des imports/exports
 * Vérifie que tous les imports sont valides et que les exports existent
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, dirname, extname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

let errors = [];
const moduleMap = new Map();

/**
 * Lit un fichier et retourne son contenu
 */
function readFile(filePath) {
    try {
        return readFileSync(filePath, 'utf-8');
    } catch (error) {
        return null;
    }
}

/**
 * Extrait les exports d'un fichier
 */
function extractExports(content) {
    const exports = new Set();
    const lines = content.split('\n');
    
    lines.forEach(line => {
        // export const/function/class
        const match1 = line.match(/export\s+(?:const|function|class|let)\s+(\w+)/);
        if (match1) {
            exports.add(match1[1]);
        }
        
        // export { ... }
        const match2 = line.match(/export\s*\{\s*([^}]+)\s*\}/);
        if (match2) {
            match2[1].split(',').forEach(name => {
                const cleanName = name.trim().split(' as ')[0].trim();
                exports.add(cleanName);
            });
        }
        
        // export default
        if (line.match(/export\s+default/)) {
            exports.add('default');
        }
    });
    
    return exports;
}

/**
 * Extrait les imports d'un fichier
 */
function extractImports(content) {
    const imports = [];
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
        // import { ... } from '...'
        const match = line.match(/import\s+(?:\{([^}]+)\}|(\w+)|(\*))\s+from\s+['"](.+?)['"]/);
        if (match) {
            const modulePath = match[4];
            const importedNames = match[1] ? match[1].split(',').map(n => n.trim().split(' as ')[0].trim()) : [];
            const defaultImport = match[2];
            const namespaceImport = match[3];
            
            imports.push({
                line: index + 1,
                module: modulePath,
                names: importedNames,
                default: defaultImport,
                namespace: namespaceImport
            });
        }
    });
    
    return imports;
}

/**
 * Résout le chemin d'un module
 */
function resolveModule(modulePath, fromFile) {
    if (modulePath.startsWith('./') || modulePath.startsWith('../')) {
        const fromDir = dirname(fromFile);
        const resolved = join(fromDir, modulePath);
        
        // Essayer avec .js
        if (statSync(resolved + '.js', { throwIfNoEntry: false })) {
            return resolved + '.js';
        }
        
        // Essayer sans extension
        if (statSync(resolved, { throwIfNoEntry: false })) {
            return resolved;
        }
        
        return null;
    }
    
    return null;
}

/**
 * Vérifie les imports d'un fichier
 */
function checkFileImports(filePath) {
    const content = readFile(filePath);
    if (!content) return;
    
    const imports = extractImports(content);
    
    imports.forEach(imp => {
        const resolvedPath = resolveModule(imp.module, filePath);
        
        if (!resolvedPath) {
            errors.push(`${filePath}:${imp.line} - Module introuvable: ${imp.module}`);
            return;
        }
        
        const moduleContent = readFile(resolvedPath);
        if (!moduleContent) {
            errors.push(`${filePath}:${imp.line} - Impossible de lire le module: ${imp.module}`);
            return;
        }
        
        const moduleExports = moduleMap.get(resolvedPath) || extractExports(moduleContent);
        moduleMap.set(resolvedPath, moduleExports);
        
        // Vérifier chaque import nommé
        imp.names.forEach(name => {
            if (!moduleExports.has(name) && name !== 'default') {
                errors.push(`${filePath}:${imp.line} - Export '${name}' introuvable dans ${imp.module}`);
            }
        });
    });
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
    console.log('🔍 Vérification des imports/exports...\n');
    
    const jsFiles = walkDir(join(rootDir, 'js'));
    
    // D'abord, extraire tous les exports
    jsFiles.forEach(file => {
        const content = readFile(file);
        if (content) {
            moduleMap.set(file, extractExports(content));
        }
    });
    
    // Ensuite, vérifier les imports
    jsFiles.forEach(file => {
        checkFileImports(file);
    });
    
    // Afficher les résultats
    if (errors.length > 0) {
        console.error('❌ ERREURS DÉTECTÉES:\n');
        errors.forEach(error => console.error(`  - ${error}`));
        console.error(`\n${errors.length} erreur(s) trouvée(s)\n`);
        process.exit(1);
    }
    
    console.log('✅ Tous les imports sont valides !\n');
}

main();
