# 🚀 JohnnyLaQualité - Démarrage Rapide

## ⚡ Setup en 5 minutes

### 1. Configuration de la base de données

**Option A: Supabase (Recommandé)**
1. Aller sur [supabase.com](https://supabase.com) → Créer un compte gratuit
2. Créer un nouveau projet
3. Copier l'URL de connexion depuis Settings → Database

**Option B: PostgreSQL local**
- Installer PostgreSQL et créer une base `johnnylaqualite`

### 2. Configuration des variables d'environnement

Créer le fichier `.env.local` à la racine:

```env
DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/[DATABASE]"
JWT_SECRET="johnnylaqualite-super-secret-jwt-key-2024-production-ready"
JWT_EXPIRES_IN="7d"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="johnnylaqualite-nextauth-secret-2024"
WHATSAPP_NUMBER="237658010572"
```

### 3. Setup automatique

```bash
# Lancer le setup automatique
npm run setup

# Ou manuellement:
npm run db:push
npm run db:seed
```

### 4. Démarrer l'application

```bash
npm run dev
```

## 🔐 Accès Admin

- **URL:** http://localhost:3000/admin/login
- **Email:** admin@johnnylaqualite.com  
- **Mot de passe:** admin123

⚠️ **Changez le mot de passe par défaut !**

## 📱 Application

- **Site public:** http://localhost:3000
- **Catalogue:** http://localhost:3000/products
- **Admin:** http://localhost:3000/admin/dashboard

## 🎯 Fonctionnalités Disponibles

### ✅ Frontend Public
- Page d'accueil responsive
- Catalogue de produits avec filtres
- Modal de commande WhatsApp
- Articles du jour

### ✅ Dashboard Admin
- Authentification sécurisée
- Système de rôles (5 niveaux)
- Gestion des produits
- Analytics de base

## 🔧 Scripts Utiles

```bash
npm run setup          # Setup complet automatique
npm run dev            # Développement
npm run build          # Build production
npm run db:test        # Tester la DB
npm run db:reset       # Reset complet
npm run db:migrate-sqlite  # Migrer depuis SQLite
```

## 🆘 Dépannage

### Erreur de connexion DB:
```bash
npm run db:test
```

### Réinitialiser complètement:
```bash
npm run db:reset
```

### Problème de permissions:
- Vérifier les variables d'environnement
- S'assurer que PostgreSQL accepte les connexions

## 📞 Support

- 📖 Documentation complète: `SETUP.md`
- 🐘 Setup PostgreSQL: `POSTGRESQL_SETUP.md`
- 🐛 Issues: Vérifier les logs dans la console

---

**🎉 Votre e-commerce est prêt en 5 minutes !**










