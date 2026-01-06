const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('🚀 JohnnyLaQualité - Setup Assistant')
console.log('=====================================\n')

function checkEnvFile() {
  const envPath = path.join(__dirname, '..', '.env.local')
  
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env.local file not found')
    console.log('📝 Creating .env.local template...')
    
    const envContent = `# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/johnnylaqualite"

# JWT
JWT_SECRET="johnnylaqualite-super-secret-jwt-key-2024-production-ready"
JWT_EXPIRES_IN="7d"

# App
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="johnnylaqualite-nextauth-secret-2024"

# WhatsApp
WHATSAPP_NUMBER="237658010572"
`
    
    fs.writeFileSync(envPath, envContent)
    console.log('✅ Created .env.local template')
    console.log('⚠️  Please update DATABASE_URL with your PostgreSQL credentials')
    return false
  }
  
  console.log('✅ .env.local file found')
  return true
}

function checkDatabaseConnection() {
  console.log('\n🔄 Testing database connection...')
  
  try {
    execSync('node scripts/test-db.js', { stdio: 'inherit' })
    return true
  } catch (error) {
    console.log('\n❌ Database connection failed')
    console.log('📖 Please follow the PostgreSQL setup guide:')
    console.log('   - Read POSTGRESQL_SETUP.md')
    console.log('   - Or use Supabase (recommended): https://supabase.com')
    return false
  }
}

function runMigrations() {
  console.log('\n🔄 Running database migrations...')
  
  try {
    execSync('npx prisma db push', { stdio: 'inherit' })
    console.log('✅ Database migrations completed')
    return true
  } catch (error) {
    console.log('❌ Migration failed')
    return false
  }
}

function seedDatabase() {
  console.log('\n🌱 Seeding database...')
  
  try {
    execSync('npm run db:seed', { stdio: 'inherit' })
    console.log('✅ Database seeded successfully')
    return true
  } catch (error) {
    console.log('❌ Seeding failed')
    return false
  }
}

function migrateFromSQLite() {
  const sqlitePath = path.join(__dirname, '..', 'prisma', 'dev.db')
  
  if (fs.existsSync(sqlitePath)) {
    console.log('\n🔄 Found existing SQLite database. Migrating data...')
    
    try {
      execSync('node scripts/migrate-from-sqlite.js', { stdio: 'inherit' })
      console.log('✅ Data migration completed')
    } catch (error) {
      console.log('⚠️  Data migration failed, but you can continue with fresh data')
    }
  }
}

function startDevServer() {
  console.log('\n🚀 Starting development server...')
  console.log('   Open http://localhost:3000 in your browser')
  console.log('   Admin panel: http://localhost:3000/admin/login')
  console.log('\n📋 Default admin credentials:')
  console.log('   Email: admin@johnnylaqualite.com')
  console.log('   Password: admin123')
  console.log('\n⚠️  Please change the default password after first login!')
  
  try {
    execSync('npm run dev', { stdio: 'inherit' })
  } catch (error) {
    console.log('❌ Failed to start dev server')
  }
}

// Main setup flow
async function main() {
  console.log('Step 1: Checking environment configuration...')
  const envOk = checkEnvFile()
  
  if (!envOk) {
    console.log('\n⏸️  Please configure your .env.local file and run this script again')
    return
  }
  
  console.log('\nStep 2: Testing database connection...')
  const dbOk = checkDatabaseConnection()
  
  if (!dbOk) {
    console.log('\n⏸️  Please fix your database connection and run this script again')
    return
  }
  
  console.log('\nStep 3: Running migrations...')
  const migrationsOk = runMigrations()
  
  if (!migrationsOk) {
    console.log('\n⏸️  Please fix migration issues and run this script again')
    return
  }
  
  console.log('\nStep 4: Migrating existing data...')
  migrateFromSQLite()
  
  console.log('\nStep 5: Seeding database...')
  const seedOk = seedDatabase()
  
  if (!seedOk) {
    console.log('\n⚠️  Seeding failed, but you can continue')
  }
  
  console.log('\n🎉 Setup completed successfully!')
  console.log('\nNext steps:')
  console.log('1. Run: npm run dev')
  console.log('2. Open: http://localhost:3000')
  console.log('3. Login to admin: http://localhost:3000/admin/login')
  console.log('4. Change default password')
  
  // Ask if user wants to start dev server
  console.log('\n❓ Do you want to start the development server now? (y/n)')
  
  // For automated setup, we'll just show the instructions
  console.log('   Run: npm run dev')
}

main().catch(console.error)










