const { PrismaClient } = require('@prisma/client')

async function testConnection() {
  const prisma = new PrismaClient()
  
  try {
    console.log('🔄 Testing database connection...')
    
    // Test basic connection
    await prisma.$connect()
    console.log('✅ Database connection successful!')
    
    // Test a simple query
    const result = await prisma.$queryRaw`SELECT 1 as test`
    console.log('✅ Database query test successful!')
    
    // Test if tables exist
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `
    console.log(`📊 Found ${tables.length} tables in database`)
    
    if (tables.length > 0) {
      console.log('Tables:', tables.map(t => t.table_name).join(', '))
    }
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message)
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 Suggestions:')
      console.log('1. Make sure PostgreSQL is running')
      console.log('2. Check your DATABASE_URL in .env.local')
      console.log('3. Try using Supabase (free): https://supabase.com')
    }
    
    if (error.message.includes('database') && error.message.includes('does not exist')) {
      console.log('\n💡 The database doesn\'t exist. Create it first:')
      console.log('   CREATE DATABASE johnnylaqualite;')
    }
    
  } finally {
    await prisma.$disconnect()
  }
}

testConnection()










