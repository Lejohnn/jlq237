# 🚀 Guide de Déploiement O2Switch via cPanel

## 📋 Vue d'ensemble

Ce guide vous accompagne étape par étape pour déployer votre application **JohnnyLaQualité** sur O2Switch via le gestionnaire de fichiers cPanel.

## ⚠️ Prérequis

- ✅ Compte O2Switch actif
- ✅ Accès au cPanel (https://onsen.o2switch.net:2083)
- ✅ Base de données MySQL créée dans O2Switch
- ✅ Accès SSH (optionnel mais recommandé)
- ✅ Node.js activé pour votre domaine dans O2Switch

---

## 📦 ÉTAPE 1 : Préparation Locale (5-10 min)

### 1.1. Copier le schéma MySQL

```bash
# Dans votre terminal, à la racine du projet
cp prisma/schema.mysql.prisma prisma/schema.prisma
```

### 1.2. Tester le build localement

```bash
# Installer les dépendances si nécessaire
npm install

# Tester le build
npm run build

# Vérifier qu'il n'y a pas d'erreurs
# Si tout est OK, continuez
```

### 1.3. Préparer les fichiers à uploader

**✅ Fichiers/Dossiers à UPLOADER :**
- `src/` (tout le dossier)
- `prisma/` (sans `dev.db` et `dev.db.backup`)
- `public/` (tout le dossier)
- `package.json`
- `package-lock.json`
- `next.config.ts`
- `tsconfig.json`
- `postcss.config.mjs`
- `eslint.config.mjs`
- `.gitignore` (optionnel)

**❌ Fichiers/Dossiers à NE PAS UPLOADER :**
- `node_modules/` (sera installé sur le serveur)
- `.next/` (sera régénéré)
- `.env.local` (fichier de développement)
- `prisma/dev.db` (base SQLite locale)
- `prisma/dev.db.backup`

---

## 📤 ÉTAPE 2 : Upload via cPanel File Manager (10-30 min)

### 2.1. Accéder au File Manager

1. Connectez-vous à votre cPanel : https://onsen.o2switch.net:2083
2. Cliquez sur **"Gestionnaire de fichiers"** ou **"File Manager"**
3. Naviguez vers le dossier de votre domaine (généralement `public_html` ou `domaine.com`)

### 2.2. Créer le dossier du projet (si nécessaire)

1. Dans le File Manager, créez un nouveau dossier (ex: `johnnylaqualite`)
2. Ou utilisez le dossier racine de votre domaine

### 2.3. Uploader les fichiers

**Option A : Upload via l'interface cPanel**

1. Sélectionnez le dossier de destination
2. Cliquez sur **"Upload"** ou **"Téléverser"**
3. Glissez-déposez les dossiers/fichiers ou utilisez le sélecteur de fichiers
4. Attendez la fin de l'upload

**Option B : Upload via FTP/SFTP (plus rapide)**

Utilisez un client FTP comme FileZilla :
- **Hôte :** `ftp.votre-domaine.com` ou l'IP fournie par O2Switch
- **Utilisateur :** Votre nom d'utilisateur cPanel
- **Mot de passe :** Votre mot de passe cPanel
- **Port :** 21 (FTP) ou 22 (SFTP)

### 2.4. Vérifier la structure

Après l'upload, votre structure devrait ressembler à :

```
public_html/
├── src/
├── prisma/
│   ├── schema.prisma (version MySQL)
│   ├── seed.ts
│   └── (pas de dev.db)
├── public/
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
└── ...
```

---

## 🗄️ ÉTAPE 3 : Configuration Base de Données MySQL (5 min)

### 3.1. Créer la base de données MySQL

1. Dans cPanel, allez dans **"Bases de données MySQL"** ou **"MySQL Databases"**
2. Créez une nouvelle base de données (ex: `johnny_db`)
3. Créez un utilisateur MySQL (ex: `johnny_user`)
4. Attribuez tous les privilèges à l'utilisateur sur la base
5. **Notez les informations :**
   - Nom de la base : `votre_prefixe_johnny_db`
   - Utilisateur : `votre_prefixe_johnny_user`
   - Mot de passe : `votre_mot_de_passe`
   - Hôte : Généralement `localhost` ou l'IP fournie

### 3.2. Format de la DATABASE_URL

```
mysql://votre_prefixe_johnny_user:votre_mot_de_passe@localhost:3306/votre_prefixe_johnny_db
```

**Exemple :**
```
mysql://onsen_johnny_user:MonMotDePasse123@localhost:3306/onsen_johnny_db
```

---

## ⚙️ ÉTAPE 4 : Configuration via SSH (Recommandé) (15-20 min)

### 4.1. Se connecter en SSH

```bash
ssh votre_utilisateur@votre-serveur.o2switch.fr
# ou
ssh votre_utilisateur@IP_DU_SERVEUR
```

**Informations SSH :**
- Trouvez-les dans cPanel → **"Accès SSH"** ou **"SSH Access"**
- Si SSH n'est pas activé, contactez le support O2Switch

#### 🔧 Dépannage : Erreur "Connection reset"

Si vous obtenez l'erreur `kex_exchange_identification: read: Connection reset` :

**1. Vérifier les informations SSH dans cPanel**
- Connectez-vous à https://onsen.o2switch.net:2083
- Allez dans **"Accès SSH"** ou **"SSH Access"**
- Vérifiez que SSH est **activé** (si non, contactez le support)
- Notez l'adresse exacte du serveur (peut être différente de l'IP)

**2. Essayer avec le nom de domaine au lieu de l'IP**
```bash
ssh sojo2165@votre-domaine.com
# ou
ssh sojo2165@serveur.o2switch.fr
```

**3. Essayer avec un port spécifique (si indiqué dans cPanel)**
```bash
ssh -p PORT_NUMBER sojo2165@IP_OU_DOMAINE
# Exemple si port 2222 :
ssh -p 2222 sojo2165@41.202.219.167
```

**4. Mode verbose pour voir les détails**
```bash
ssh -v sojo2165@41.202.219.167
# ou encore plus détaillé :
ssh -vvv sojo2165@41.202.219.167
```

**5. Vérifier si SSH est activé sur votre compte**
- Dans cPanel, section **"Accès SSH"**
- Si vous voyez "SSH désactivé", activez-le ou contactez le support O2Switch

**6. Attendre quelques minutes**
- Si vous avez fait plusieurs tentatives, le serveur peut bloquer temporairement votre IP
- Attendez 5-10 minutes avant de réessayer

**7. Vérifier votre connexion réseau**
```bash
# Tester la connectivité au serveur
ping 41.202.219.167
```

**8. Contacter le support O2Switch**
- Si rien ne fonctionne, contactez le support avec :
  - Votre nom d'utilisateur : `sojo2165`
  - Les IPs testées : `109.234.166.46` et `41.202.219.167`
  - L'erreur exacte : `Connection reset by [IP] port 22`

### 4.2. Naviguer vers le dossier du projet

```bash
cd ~/public_html/johnnylaqualite
# ou
cd ~/domaine.com
```

### 4.3. Créer le fichier .env

```bash
nano .env
```

**Contenu du fichier `.env` :**

```env
# Base de données MySQL O2Switch
DATABASE_URL="mysql://votre_prefixe_johnny_user:votre_mot_de_passe@localhost:3306/votre_prefixe_johnny_db"

# JWT Secret (GÉNÉRER UN SECRET FORT - minimum 32 caractères)
JWT_SECRET="votre-secret-jwt-tres-long-et-securise-minimum-32-caracteres-2024-production-unique"
JWT_EXPIRES_IN="7d"

# URL de production (VOTRE DOMAINE)
NEXT_PUBLIC_SITE_URL="https://votre-domaine.com"

# Environnement
NODE_ENV="production"
```

**Pour générer un JWT_SECRET fort :**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Sauvegarder et quitter :** `Ctrl+X`, puis `Y`, puis `Entrée`

### 4.4. Installer les dépendances

```bash
npm install --production
```

### 4.5. Générer Prisma Client

```bash
npx prisma generate
```

### 4.6. Appliquer le schéma à MySQL

```bash
npx prisma db push
```

### 4.7. Créer l'admin initial

```bash
npx tsx prisma/seed.ts
```

### 4.8. Builder le projet

```bash
npm run build
```

### 4.9. Tester le démarrage

```bash
npm start
```

Si tout fonctionne, arrêtez avec `Ctrl+C`

---

## 🔧 ÉTAPE 5 : Configuration O2Switch Panel (10 min)

### 5.1. Activer Node.js

1. Dans cPanel, cherchez **"Node.js"** ou **"Node.js Selector"**
2. Sélectionnez votre domaine
3. Choisissez la version Node.js (18+ recommandé)
4. **Script de démarrage :** `npm start`
5. **Dossier racine :** Le chemin vers votre projet
6. Activez l'application

### 5.2. Configurer les variables d'environnement (si supporté)

Si O2Switch permet de définir des variables d'environnement dans le panel :
- Ajoutez toutes les variables du fichier `.env`

### 5.3. Activer HTTPS/SSL

1. Dans cPanel, allez dans **"SSL/TLS"** ou **"Let's Encrypt SSL"**
2. Activez SSL pour votre domaine (gratuit avec O2Switch)
3. Forcez HTTPS si possible

---

## 🚀 ÉTAPE 6 : Process Manager PM2 (Recommandé) (5 min)

PM2 permet de garder l'application en ligne même après déconnexion SSH.

### 6.1. Installer PM2

```bash
npm install -g pm2
```

### 6.2. Lancer l'application avec PM2

```bash
cd ~/public_html/johnnylaqualite
pm2 start npm --name "johnnylaqualite" -- start
```

### 6.3. Sauvegarder la configuration

```bash
pm2 save
pm2 startup
```

### 6.4. Commandes PM2 utiles

```bash
# Voir les logs
pm2 logs johnnylaqualite

# Redémarrer
pm2 restart johnnylaqualite

# Arrêter
pm2 stop johnnylaqualite

# Voir le statut
pm2 status
```

---

## ✅ ÉTAPE 7 : Vérifications Post-Déploiement

### 7.1. Site Public

- [ ] `https://votre-domaine.com` accessible
- [ ] Page d'accueil s'affiche correctement
- [ ] Produits s'affichent
- [ ] Pas d'erreurs dans la console du navigateur (F12)

### 7.2. Admin

- [ ] `https://votre-domaine.com/admin/login` accessible
- [ ] Connexion avec :
  - **Email:** `admin@johnnylaqualite.com`
  - **Password:** `admin123`
- [ ] Dashboard fonctionne
- [ ] Statistiques s'affichent

### 7.3. Fonctionnalités

- [ ] Créer un produit
- [ ] Upload d'image fonctionne
- [ ] Modifier le numéro WhatsApp
- [ ] Commandes WhatsApp fonctionnent

### 7.4. Base de Données

- [ ] Tables créées (vérifier via phpMyAdmin dans cPanel)
- [ ] Admin créé (vérifier dans la table `users`)
- [ ] Paramètres initialisés (vérifier `settings`)

---

## 🔐 Identifiants par Défaut

Après le seed, vous pouvez vous connecter avec :

**Super Admin :**
- Email: `admin@johnnylaqualite.com`
- Password: `admin123`

⚠️ **Changez ce mot de passe après la première connexion !**

---

## 🐛 Dépannage

### Erreur SSH : "Connection reset" ou "kex_exchange_identification"

**Symptômes :**
```
kex_exchange_identification: read: Connection reset
Connection reset by [IP] port 22
```

**Solutions :**

1. **Vérifier que SSH est activé dans cPanel**
   - Allez dans cPanel → **"Accès SSH"** ou **"SSH Access"**
   - Activez SSH si nécessaire (ou contactez le support)

2. **Utiliser le nom de domaine au lieu de l'IP**
   ```bash
   ssh utilisateur@votre-domaine.com
   ```

3. **Vérifier le port SSH (peut être différent de 22)**
   ```bash
   ssh -p PORT utilisateur@IP
   # Vérifiez le port dans cPanel → Accès SSH
   ```

4. **Mode verbose pour diagnostiquer**
   ```bash
   ssh -vvv utilisateur@IP
   ```

5. **Attendre si trop de tentatives**
   - Le serveur peut bloquer temporairement après plusieurs échecs
   - Attendez 5-10 minutes avant de réessayer

6. **Contacter le support O2Switch**
   - Fournissez votre nom d'utilisateur et les IPs testées
   - Demandez la vérification de l'activation SSH sur votre compte

### Erreur : "Cannot connect to database"

**Solution :**
1. Vérifiez la `DATABASE_URL` dans `.env`
2. Vérifiez que la base MySQL existe et que l'utilisateur a les bons privilèges
3. Testez la connexion via phpMyAdmin

### Erreur : "Module not found"

**Solution :**
```bash
cd ~/public_html/johnnylaqualite
npm install --production
```

### Erreur : "Prisma Client not generated"

**Solution :**
```bash
npx prisma generate
```

### Application ne démarre pas

**Solution :**
1. Vérifiez les logs : `pm2 logs johnnylaqualite`
2. Vérifiez que le port est correctement configuré
3. Vérifiez les variables d'environnement

### Erreur 500 sur le site

**Solution :**
1. Vérifiez les logs du serveur dans cPanel
2. Vérifiez les logs PM2 : `pm2 logs`
3. Vérifiez que toutes les dépendances sont installées

---

## 📞 Support

**Documentation O2Switch :**
- [Documentation O2Switch](https://www.o2switch.fr/support/)
- Support client : Via votre espace client O2Switch

**En cas de problème :**
1. Vérifiez les logs (PM2, cPanel, navigateur)
2. Consultez la documentation ci-dessus
3. Contactez le support O2Switch si nécessaire

---

## 🎯 Résumé des Commandes Essentielles

```bash
# Se connecter en SSH
ssh utilisateur@serveur.o2switch.fr

# Aller dans le projet
cd ~/public_html/johnnylaqualite

# Installer les dépendances
npm install --production

# Générer Prisma
npx prisma generate

# Appliquer le schéma
npx prisma db push

# Créer l'admin
npx tsx prisma/seed.ts

# Builder
npm run build

# Lancer avec PM2
pm2 start npm --name "johnnylaqualite" -- start
pm2 save
```

---

**Bon déploiement ! 🚀**




