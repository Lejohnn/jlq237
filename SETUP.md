# 🚀 JohnnyLaQualité - Guide de Configuration

## 📋 Prérequis

- Node.js 18+ 
- PostgreSQL 14+
- npm ou yarn

## 🛠️ Installation

### 1. Installation des dépendances
```bash
npm install
```

### 2. Configuration de la base de données

#### Option A: PostgreSQL local
1. Installer PostgreSQL sur votre machine
2. Créer une base de données :
```sql
CREATE DATABASE johnnylaqualite;
CREATE USER johnny_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE johnnylaqualite TO johnny_user;
```

#### Option B: PostgreSQL en ligne (Recommandé pour production)
- Utiliser des services comme :
  - Supabase (gratuit)
  - Railway
  - PlanetScale
  - Neon

### 3. Configuration des variables d'environnement

Créer un fichier `.env.local` à la racine du projet :

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/johnnylaqualite"

# JWT
JWT_SECRET="your-super-secret-jwt-key-here-minimum-32-characters"
JWT_EXPIRES_IN="7d"

# App
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-here"

# WhatsApp
WHATSAPP_NUMBER="237658010572"

# Email (pour notifications futures)
SMTP_HOST=""
SMTP_PORT=""
SMTP_USER=""
SMTP_PASS=""
```

### 4. Initialisation de la base de données

```bash
# Générer le client Prisma
npm run db:generate

# Créer et appliquer les migrations
npm run db:migrate

# Peupler la base avec des données de test
npm run db:seed
```

### 5. Lancement de l'application

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

## 🔐 Comptes par défaut

### Super Admin
- **Email:** admin@johnnylaqualite.com
- **Mot de passe:** admin123

⚠️ **IMPORTANT:** Changez le mot de passe par défaut après la première connexion !

## 👥 Système de Rôles

### SUPER_ADMIN
- Accès complet au système
- Gestion des utilisateurs et rôles
- Toutes les permissions

### ADMIN
- Gestion complète des produits, commandes et contenu
- Analytics et paramètres
- Pas d'accès à la gestion des rôles

### PRODUCT_MANAGER
- Gestion des produits et catégories
- Lecture des analytics
- Pas d'accès aux commandes

### CONTENT_MANAGER
- Gestion du contenu et articles
- Lecture des produits
- Pas d'accès aux commandes

### ORDER_MANAGER
- Gestion des commandes et clients
- Lecture des produits et analytics
- Pas d'accès au contenu

## 🗂️ Structure du Projet

```
src/
├── app/                    # Pages Next.js (App Router)
│   ├── admin/             # Interface d'administration
│   ├── api/               # API Routes
│   └── products/          # Pages publiques
├── components/            # Composants React
│   ├── ui/               # Composants UI de base
│   ├── layout/           # Composants de mise en page
│   └── product/          # Composants liés aux produits
├── lib/                  # Utilitaires et logique métier
│   ├── auth.ts          # Authentification
│   ├── permissions.ts   # Système de permissions
│   ├── middleware.ts    # Middleware de sécurité
│   └── db.ts           # Configuration Prisma
└── types/               # Types TypeScript
```

## 🔧 Scripts Disponibles

```bash
# Développement
npm run dev              # Lancer en mode développement
npm run build           # Construire pour la production
npm run start           # Lancer en mode production

# Base de données
npm run db:generate     # Générer le client Prisma
npm run db:push         # Pousser le schéma vers la DB
npm run db:migrate      # Créer une nouvelle migration
npm run db:seed         # Peupler la base avec des données
npm run db:reset        # Réinitialiser la base complètement

# Qualité du code
npm run lint            # Vérifier le code avec ESLint
```

## 🚀 Déploiement

### Variables d'environnement de production
```env
DATABASE_URL="postgresql://user:password@host:5432/database"
JWT_SECRET="your-production-secret-key"
NEXTAUTH_SECRET="your-production-nextauth-secret"
NEXTAUTH_URL="https://yourdomain.com"
```

### Plateformes recommandées
- **Vercel** (pour le frontend)
- **Railway/Heroku** (pour la base de données)
- **Supabase** (solution complète)

## 🔒 Sécurité

- Mots de passe hashés avec bcrypt
- JWT pour l'authentification
- Middleware de rate limiting
- Validation des permissions côté serveur
- Cookies HTTP-only pour les tokens

## 📱 Fonctionnalités

### Frontend Public
- ✅ Page d'accueil responsive
- ✅ Catalogue de produits avec filtres
- ✅ Modal de commande WhatsApp
- ✅ Articles du jour

### Dashboard Admin
- ✅ Authentification sécurisée
- ✅ Système de rôles et permissions
- ✅ Gestion des produits
- ✅ Gestion des commandes
- ✅ Gestion du contenu
- ✅ Analytics de base

### API
- ✅ Endpoints d'authentification
- ✅ Middleware de sécurité
- ✅ Rate limiting
- ✅ Validation des permissions

## 🐛 Dépannage

### Problèmes de base de données
```bash
# Vérifier la connexion
npx prisma db pull

# Réinitialiser complètement
npm run db:reset
```

### Problèmes d'authentification
- Vérifier que `JWT_SECRET` est défini
- S'assurer que les cookies sont activés
- Vérifier les logs dans la console

### Problèmes de permissions
- Vérifier que l'utilisateur a le bon rôle
- Contrôler les permissions dans `src/lib/permissions.ts`

## 📞 Support

Pour toute question ou problème :
- Vérifier les logs dans la console
- Consulter la documentation Prisma
- Ouvrir une issue sur le repository

---

**Développé avec ❤️ pour JohnnyLaQualité**










