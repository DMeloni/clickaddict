#!/usr/bin/env node

/**
 * Script de vérification rapide des imports/exports
 * Vérifie que tous les imports sont valides avant le test
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

let errors = [];
let importsMap = new Map();
let exportsMap = new Map();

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
 * Extrait tous les exports d'un fichier
 */
function extractExports(filePath, content) {
    const exports = new Set();
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
        // export const/function/class
        const match1 = line.match(/export\s+(?:const|function|class|let|var)\s+(\w+)/);
        if (match1) {
            exports.add(match1[1]);
        }
        
        // export { ... }
        const match2 = line.match(/export\s*\{\s*([^}]+)\s*\}/);
        if (match2) {
            match2[1].split(',').forEach(name => {
                const cleanName = name.trim().split(' as ')[0].trim();
                if (cleanName) exports.add(cleanName);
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
 * Extrait tous les imports d'un fichier
 */
function extractImports(filePath, content) {
    const imports = [];
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
        // import { ... } from '...'
        const match = line.match(/import\s+(?:\{([^}]+)\}|(\w+)|(\*)\s+as\s+(\w+))\s+from\s+['"](.+?)['"]/);
        if (match) {
            const modulePath = match[6];
            const importedNames = match[1] ? match[1].split(',').map(n => n.trim().split(' as ')[0].trim()) : [];
            const defaultImport = match[2];
            const namespaceImport = match[4];
            
            imports.push({
                line: index + 1,
                module: modulePath,
                names: importedNames.filter(n => n),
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
        try {
            if (statSync(resolved + '.js')) {
                return resolved + '.js';
            }
        } catch {}
        
        // Essayer sans extension
        try {
            if (statSync(resolved)) {
                return resolved;
            }
        } catch {}
    }
    
    return null;
}

/**
 * Vérifie un fichier
 */
function verifyFile(filePath) {
    const content = readFile(filePath);
    if (!content) return;
    
    // Extraire exports
    const exports = extractExports(filePath, content);
    exportsMap.set(filePath, exports);
    
    // Extraire imports
    const imports = extractImports(filePath, content);
    
    // Vérifier chaque import
    imports.forEach(imp => {
        const resolvedPath = resolveModule(imp.module, filePath);
        
        if (!resolvedPath) {
            errors.push(`${filePath}:${imp.line} - Module introuvable: ${imp.module}`);
            return;
        }
        
        // Vérifier que le fichier existe
        try {
            statSync(resolvedPath);
        } catch {
            errors.push(`${filePath}:${imp.line} - Fichier introuvable: ${imp.module} (résolu: ${resolvedPath})`);
            return;
        }
        
        // Charger les exports du module importé
        const moduleContent = readFile(resolvedPath);
        if (moduleContent) {
            const moduleExports = extractExports(resolvedPath, moduleContent);
            exportsMap.set(resolvedPath, moduleExports);
            
            // Vérifier chaque import nommé
            imp.names.forEach(name => {
                if (!moduleExports.has(name) && name !== 'default') {
                    errors.push(`${filePath}:${imp.line} - Export '${name}' introuvable dans ${imp.module}`);
                }
            });
        }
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
    
    // Première passe : extraire tous les exports
    jsFiles.forEach(file => {
        const content = readFile(file);
        if (content) {
            exportsMap.set(file, extractExports(file, content));
        }
    });
    
    // Deuxième passe : vérifier les imports
    jsFiles.forEach(file => {
        verifyFile(file);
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
