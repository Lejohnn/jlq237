const { PrismaClient } = require('@prisma/client')
const Database = require('better-sqlite3')
const fs = require('fs')
const path = require('path')

async function migrateFromSQLite() {
  console.log('🔄 Starting migration from SQLite to PostgreSQL...')
  
  // Check if old SQLite database exists
  const sqlitePath = path.join(__dirname, '..', 'prisma', 'dev.db')
  if (!fs.existsSync(sqlitePath)) {
    console.log('❌ No SQLite database found. Skipping migration.')
    return
  }
  
  // Connect to SQLite
  const sqlite = new Database(sqlitePath)
  
  // Connect to PostgreSQL
  const pg = new PrismaClient()
  
  try {
    await pg.$connect()
    console.log('✅ Connected to PostgreSQL')
    
    // Migrate products
    console.log('📦 Migrating products...')
    const products = sqlite.prepare('SELECT * FROM Product').all()
    
    for (const product of products) {
      try {
        await pg.product.create({
          data: {
            id: product.id,
            name: product.name,
            slug: product.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
            description: product.description,
            price: product.price,
            category: product.category,
            stock: product.stock,
            isActive: product.isActive,
            status: 'ACTIVE',
            createdAt: new Date(product.createdAt),
            updatedAt: new Date(product.updatedAt)
          }
        })
        console.log(`  ✅ Migrated product: ${product.name}`)
      } catch (error) {
        console.log(`  ⚠️  Skipped product ${product.name}: ${error.message}`)
      }
    }
    
    // Migrate orders
    console.log('📋 Migrating orders...')
    const orders = sqlite.prepare('SELECT * FROM Order').all()
    
    for (const order of orders) {
      try {
        // Create customer first
        const customer = await pg.customer.upsert({
          where: { phone: order.customerPhone || 'unknown' },
          update: {},
          create: {
            firstName: order.customerName.split(' ')[0] || 'Unknown',
            lastName: order.customerName.split(' ').slice(1).join(' ') || 'Customer',
            phone: order.customerPhone || 'unknown'
          }
        })
        
        // Create order
        const newOrder = await pg.order.create({
          data: {
            id: order.id,
            customerId: customer.id,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            subtotal: order.quantity * order.price || 0,
            total: order.quantity * order.price || 0,
            status: order.status.toUpperCase(),
            createdAt: new Date(order.createdAt),
            updatedAt: new Date(order.updatedAt)
          }
        })
        
        // Create order item
        await pg.orderItem.create({
          data: {
            orderId: newOrder.id,
            productId: order.productId,
            quantity: order.quantity,
            price: order.price || 0,
            total: (order.quantity || 0) * (order.price || 0)
          }
        })
        
        console.log(`  ✅ Migrated order: ${order.customerName}`)
      } catch (error) {
        console.log(`  ⚠️  Skipped order ${order.id}: ${error.message}`)
      }
    }
    
    console.log('🎉 Migration completed successfully!')
    console.log(`📊 Migrated ${products.length} products and ${orders.length} orders`)
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message)
  } finally {
    sqlite.close()
    await pg.$disconnect()
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateFromSQLite()
}

module.exports = migrateFromSQLite










