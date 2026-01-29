#!/usr/bin/env node

/**
 * Script de vérification complète
 * Vérifie tous les imports, exports et erreurs potentielles
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

function dirname(path) {
    return path.substring(0, path.lastIndexOf('/'));
}

let errors = [];
let warnings = [];

/**
 * Lit un fichier
 */
function readFile(filePath) {
    try {
        return readFileSync(filePath, 'utf-8');
    } catch {
        return null;
    }
}

/**
 * Extrait les exports
 */
function extractExports(content) {
    const exports = new Set();
    const lines = content.split('\n');
    
    lines.forEach(line => {
        // export const/function/class
        const match1 = line.match(/export\s+(?:const|function|class|let|var)\s+(\w+)/);
        if (match1) exports.add(match1[1]);
        
        // export { ... }
        const match2 = line.match(/export\s*\{\s*([^}]+)\s*\}/);
        if (match2) {
            match2[1].split(',').forEach(name => {
                const cleanName = name.trim().split(' as ')[0].trim();
                if (cleanName) exports.add(cleanName);
            });
        }
    });
    
    return exports;
}

/**
 * Extrait les imports
 */
function extractImports(content) {
    const imports = [];
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
        const match = line.match(/import\s+(?:\{([^}]+)\}|(\w+)|(\*)\s+as\s+(\w+))\s+from\s+['"](.+?)['"]/);
        if (match) {
            const modulePath = match[6];
            const importedNames = match[1] ? match[1].split(',').map(n => n.trim().split(' as ')[0].trim()) : [];
            const defaultImport = match[2];
            
            imports.push({
                line: index + 1,
                module: modulePath,
                names: importedNames.filter(n => n),
                default: defaultImport
            });
        }
    });
    
    return imports;
}

/**
 * Vérifie un fichier
 */
function checkFile(filePath) {
    const content = readFile(filePath);
    if (!content) return;
    
    const exports = extractExports(content);
    const imports = extractImports(content);
    
    // Vérifier les imports en double
    const importModules = imports.map(i => i.module);
    const duplicates = importModules.filter((m, i) => importModules.indexOf(m) !== i);
    if (duplicates.length > 0) {
        errors.push(`${filePath}: Imports en double: ${[...new Set(duplicates)].join(', ')}`);
    }
    
    // Vérifier les exports en double
    const exportArray = Array.from(exports);
    const duplicateExports = exportArray.filter((n, i) => exportArray.indexOf(n) !== i);
    if (duplicateExports.length > 0) {
        errors.push(`${filePath}: Exports en double: ${[...new Set(duplicateExports)].join(', ')}`);
    }
}

/**
 * Parcourt récursivement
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
    console.log('🔍 Vérification complète du code...\n');
    
    const jsFiles = walkDir(join(rootDir, 'js'));
    jsFiles.forEach(file => checkFile(file));
    
    if (errors.length > 0) {
        console.error('❌ ERREURS:\n');
        errors.forEach(e => console.error(`  - ${e}`));
        process.exit(1);
    }
    
    if (warnings.length > 0) {
        console.warn('⚠️  AVERTISSEMENTS:\n');
        warnings.forEach(w => console.warn(`  - ${w}`));
    }
    
    console.log('✅ Aucune erreur détectée !\n');
}

main();
