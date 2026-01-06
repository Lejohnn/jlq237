#!/usr/bin/env node

/**
 * Script de préparation au déploiement O2Switch
 * 
 * Ce script :
 * 1. Copie le schéma MySQL
 * 2. Vérifie que les fichiers nécessaires existent
 * 3. Crée une liste des fichiers à uploader
 * 4. Génère un fichier .env.example pour la production
 */

const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFileExists(filePath) {
  return fs.existsSync(filePath);
}

function copySchema() {
  const mysqlSchema = path.join(__dirname, '../prisma/schema.mysql.prisma');
  const targetSchema = path.join(__dirname, '../prisma/schema.prisma');
  const sqliteSchema = path.join(__dirname, '../prisma/schema.sqlite.prisma');

  if (!checkFileExists(mysqlSchema)) {
    log('❌ Fichier schema.mysql.prisma introuvable!', 'red');
    return false;
  }

  // Sauvegarder l'ancien schéma si c'est SQLite
  if (checkFileExists(targetSchema)) {
    const content = fs.readFileSync(targetSchema, 'utf8');
    if (content.includes('provider = "sqlite"')) {
      log('💾 Sauvegarde de l\'ancien schéma SQLite...', 'yellow');
      fs.writeFileSync(sqliteSchema, content);
    }
  }

  // Copier le schéma MySQL
  fs.copyFileSync(mysqlSchema, targetSchema);
  log('✅ Schéma MySQL copié avec succès!', 'green');
  return true;
}

function checkRequiredFiles() {
  const requiredFiles = [
    'package.json',
    'next.config.ts',
    'tsconfig.json',
    'prisma/schema.prisma',
    'src/app/layout.tsx',
  ];

  log('\n📋 Vérification des fichiers requis...', 'blue');
  let allExist = true;

  requiredFiles.forEach(file => {
    const filePath = path.join(__dirname, '..', file);
    if (checkFileExists(filePath)) {
      log(`  ✅ ${file}`, 'green');
    } else {
      log(`  ❌ ${file} - MANQUANT!`, 'red');
      allExist = false;
    }
  });

  return allExist;
}

function generateUploadList() {
  const rootDir = path.join(__dirname, '..');
  const filesToUpload = [];
  const filesToIgnore = [
    'node_modules',
    '.next',
    '.git',
    'dev.db',
    'dev.db.backup',
    '.env.local',
    '.env',
    'DEPLOIEMENT_O2SWITCH.md',
    '*.md',
  ];

  function shouldIgnore(filePath) {
    const relativePath = path.relative(rootDir, filePath);
    return filesToIgnore.some(pattern => {
      if (pattern.includes('*')) {
        return relativePath.endsWith(pattern.replace('*', ''));
      }
      return relativePath.includes(pattern);
    });
  }

  function scanDirectory(dir) {
    const items = fs.readdirSync(dir);

    items.forEach(item => {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);

      if (shouldIgnore(fullPath)) {
        return;
      }

      if (stat.isDirectory()) {
        scanDirectory(fullPath);
      } else {
        const relativePath = path.relative(rootDir, fullPath);
        filesToUpload.push(relativePath);
      }
    });
  }

  scanDirectory(rootDir);

  const uploadListPath = path.join(__dirname, '..', 'FICHIERS_A_UPLOADER.txt');
  const content = `# Fichiers à uploader sur O2Switch\n\n${filesToUpload.join('\n')}\n\nTotal: ${filesToUpload.length} fichiers`;
  fs.writeFileSync(uploadListPath, content);
  log(`\n📄 Liste des fichiers créée: FICHIERS_A_UPLOADER.txt (${filesToUpload.length} fichiers)`, 'green');
}

function generateEnvExample() {
  const envExamplePath = path.join(__dirname, '..', '.env.production.example');
  const content = `# Configuration de production O2Switch
# Copiez ce fichier en .env sur le serveur et remplissez les valeurs

# Base de données MySQL O2Switch
# Format: mysql://username:password@host:3306/database_name
DATABASE_URL="mysql://votre_prefixe_user:votre_mot_de_passe@localhost:3306/votre_prefixe_db"

# JWT Secret (GÉNÉRER UN SECRET FORT - minimum 32 caractères)
# Générer avec: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET="votre-secret-jwt-tres-long-et-securise-minimum-32-caracteres-2024-production-unique"
JWT_EXPIRES_IN="7d"

# URL de production (VOTRE DOMAINE)
NEXT_PUBLIC_SITE_URL="https://votre-domaine.com"

# Environnement
NODE_ENV="production"
`;

  fs.writeFileSync(envExamplePath, content);
  log('📝 Fichier .env.production.example créé!', 'green');
}

function main() {
  log('\n🚀 Préparation au déploiement O2Switch\n', 'blue');

  // 1. Copier le schéma MySQL
  log('\n1️⃣  Copie du schéma MySQL...', 'blue');
  if (!copySchema()) {
    log('\n❌ Échec de la préparation!', 'red');
    process.exit(1);
  }

  // 2. Vérifier les fichiers requis
  log('\n2️⃣  Vérification des fichiers requis...', 'blue');
  if (!checkRequiredFiles()) {
    log('\n⚠️  Certains fichiers sont manquants, mais la préparation continue...', 'yellow');
  }

  // 3. Générer la liste des fichiers à uploader
  log('\n3️⃣  Génération de la liste des fichiers à uploader...', 'blue');
  generateUploadList();

  // 4. Générer .env.example
  log('\n4️⃣  Génération du fichier .env.example...', 'blue');
  generateEnvExample();

  log('\n✅ Préparation terminée avec succès!\n', 'green');
  log('📋 Prochaines étapes:', 'blue');
  log('  1. Vérifiez le fichier FICHIERS_A_UPLOADER.txt', 'yellow');
  log('  2. Testez le build: npm run build', 'yellow');
  log('  3. Suivez le guide DEPLOIEMENT_O2SWITCH.md', 'yellow');
  log('\n');
}

main();




