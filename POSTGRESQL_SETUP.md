# 🐘 Configuration PostgreSQL - Guide Rapide

## 🚀 Option 1: Supabase (Recommandé - Gratuit)

### Étapes:
1. Aller sur [supabase.com](https://supabase.com)
2. Créer un compte gratuit
3. Créer un nouveau projet
4. Copier l'URL de connexion
5. L'ajouter dans votre `.env.local`

```env
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
```

## 🖥️ Option 2: PostgreSQL Local

### Windows:
1. Télécharger PostgreSQL depuis [postgresql.org](https://postgresql.org/download/windows/)
2. Installer avec l'option "Stack Builder"
3. Créer une base de données:
```sql
CREATE DATABASE johnnylaqualite;
CREATE USER johnny_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE johnnylaqualite TO johnny_user;
```

### macOS:
```bash
# Installer avec Homebrew
brew install postgresql
brew services start postgresql

# Créer la base
createdb johnnylaqualite
```

### Linux (Ubuntu/Debian):
```bash
# Installer
sudo apt update
sudo apt install postgresql postgresql-contrib

# Créer la base
sudo -u postgres createdb johnnylaqualite
sudo -u postgres createuser johnny_user
sudo -u postgres psql -c "ALTER USER johnny_user PASSWORD 'your_password';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE johnnylaqualite TO johnny_user;"
```

## ⚙️ Configuration .env.local

Créer le fichier `.env.local` à la racine du projet:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/johnnylaqualite"

# JWT
JWT_SECRET="johnnylaqualite-super-secret-jwt-key-2024-production-ready"
JWT_EXPIRES_IN="7d"

# App
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="johnnylaqualite-nextauth-secret-2024"

# WhatsApp
WHATSAPP_NUMBER="237658010572"
```

## 🧪 Test de Connexion

Une fois PostgreSQL configuré:

```bash
# Tester la connexion
node scripts/test-db.js

# Si ça marche, lancer les migrations
npm run db:push

# Puis peupler la base
npm run db:seed
```

## 🔧 Dépannage

### Erreur "ECONNREFUSED":
- PostgreSQL n'est pas démarré
- Mauvaise URL de connexion

### Erreur "database does not exist":
- Créer la base de données manuellement

### Erreur "permission denied":
- Vérifier les permissions utilisateur

## 💡 Recommandation

**Utilisez Supabase** pour commencer rapidement:
- ✅ Gratuit jusqu'à 500MB
- ✅ Interface web intuitive
- ✅ Sauvegarde automatique
- ✅ Pas d'installation locale
- ✅ URL de connexion prête à l'emploi










