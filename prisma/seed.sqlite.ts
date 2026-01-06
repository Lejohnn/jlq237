import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/auth'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create roles
  console.log('📝 Creating roles...')
  const roles = [
    {
      name: 'SUPER_ADMIN',
      description: 'Accès complet au système, gestion des utilisateurs et des rôles',
      permissions: JSON.stringify(['*'])
    },
    {
      name: 'ADMIN',
      description: 'Gestion complète des produits, commandes et contenu',
      permissions: JSON.stringify([
        'users:read',
        'products:create',
        'products:read',
        'products:update',
        'products:delete',
        'categories:create',
        'categories:read',
        'categories:update',
        'categories:delete',
        'orders:create',
        'orders:read',
        'orders:update',
        'orders:delete',
        'customers:create',
        'customers:read',
        'customers:update',
        'customers:delete',
        'articles:create',
        'articles:read',
        'articles:update',
        'articles:delete',
        'analytics:read',
        'settings:read',
        'settings:update'
      ])
    },
    {
      name: 'PRODUCT_MANAGER',
      description: 'Gestion des produits et catégories',
      permissions: JSON.stringify([
        'products:create',
        'products:read',
        'products:update',
        'categories:read',
        'analytics:read'
      ])
    },
    {
      name: 'CONTENT_MANAGER',
      description: 'Gestion du contenu et des articles',
      permissions: JSON.stringify([
        'articles:create',
        'articles:read',
        'articles:update',
        'articles:delete',
        'products:read'
      ])
    },
    {
      name: 'ORDER_MANAGER',
      description: 'Gestion des commandes et clients',
      permissions: JSON.stringify([
        'orders:read',
        'orders:update',
        'customers:read',
        'customers:update',
        'products:read',
        'analytics:read'
      ])
    }
  ]

  const createdRoles = await Promise.all(
    roles.map(role =>
      prisma.role.upsert({
        where: { name: role.name },
        update: {},
        create: role
      })
    )
  )

  console.log(`✅ Created ${createdRoles.length} roles`)

  // Create super admin user
  console.log('👤 Creating super admin user...')
  const superAdminRole = createdRoles.find(r => r.name === 'SUPER_ADMIN')
  if (!superAdminRole) throw new Error('Super admin role not found')

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@johnnylaqualite.com' },
    update: {},
    create: {
      email: 'admin@johnnylaqualite.com',
      password: await hashPassword('admin123'), // Change this in production!
      firstName: 'Johnny',
      lastName: 'La Qualité',
      phone: '237658010572',
      roleId: superAdminRole.id,
      isActive: true
    }
  })

  console.log('✅ Created super admin user')

  // Create categories
  console.log('📦 Creating categories...')
  const categories = [
    {
      name: 'Accessoires Mobile',
      slug: 'accessoires-mobile',
      description: 'Power banks, câbles, étuis et accessoires pour smartphones'
    },
    {
      name: 'Accessoires PC',
      slug: 'accessoires-pc',
      description: 'Souris, claviers, supports et accessoires pour ordinateurs'
    },
    {
      name: 'Audio',
      slug: 'audio',
      description: 'Casques, enceintes, micros et équipements audio'
    },
    {
      name: 'Stockage',
      slug: 'stockage',
      description: 'Clés USB, disques durs, cartes mémoire'
    }
  ]

  const createdCategories = await Promise.all(
    categories.map(category =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: {},
        create: category
      })
    )
  )

  console.log(`✅ Created ${createdCategories.length} categories`)

  // Create products
  console.log('🛍️ Creating products...')
  const products = [
    {
      name: 'Clé USB 32GB',
      slug: 'cle-usb-32gb',
      description: 'Clé USB 3.0 haute vitesse, 32GB de stockage, compatible avec tous les appareils. Transfert de données ultra-rapide et design compact.',
      shortDescription: 'Clé USB 3.0 haute vitesse 32GB',
      price: 15000,
      sku: 'USB32-001',
      stock: 25,
      lowStockThreshold: 5,
      categorySlug: 'stockage',
      images: JSON.stringify(['/products/usb-32gb.jpg']),
      thumbnail: '/products/usb-32gb.jpg'
    },
    {
      name: 'Power Bank 20000mAh',
      slug: 'power-bank-20000mah',
      description: 'Batterie externe haute capacité, charge rapide, compatible avec tous les smartphones. Autonomie exceptionnelle pour vos déplacements.',
      shortDescription: 'Batterie externe 20000mAh',
      price: 25000,
      sku: 'PB20K-001',
      stock: 15,
      lowStockThreshold: 3,
      categorySlug: 'accessoires-mobile',
      images: JSON.stringify(['/products/powerbank-20000.jpg']),
      thumbnail: '/products/powerbank-20000.jpg'
    },
    {
      name: 'Souris Gaming RGB',
      slug: 'souris-gaming-rgb',
      description: 'Souris gaming avec éclairage RGB, 6 boutons programmables, capteur haute précision. Parfaite pour les jeux et le travail.',
      shortDescription: 'Souris gaming RGB programmable',
      price: 18000,
      sku: 'SMG-001',
      stock: 20,
      lowStockThreshold: 5,
      categorySlug: 'accessoires-pc',
      images: JSON.stringify(['/products/souris-gaming.jpg']),
      thumbnail: '/products/souris-gaming.jpg'
    },
    {
      name: 'Clavier Mécanique',
      slug: 'clavier-mecanique',
      description: 'Clavier mécanique avec switches bleus, rétroéclairage LED, design compact. Sensation de frappe premium pour une meilleure productivité.',
      shortDescription: 'Clavier mécanique LED',
      price: 35000,
      sku: 'CM-001',
      stock: 12,
      lowStockThreshold: 3,
      categorySlug: 'accessoires-pc',
      images: JSON.stringify(['/products/clavier-mecanique.jpg']),
      thumbnail: '/products/clavier-mecanique.jpg'
    },
    {
      name: 'Casque Bluetooth',
      slug: 'casque-bluetooth',
      description: 'Casque audio sans fil, réduction de bruit, autonomie 20h, micro intégré. Son haute qualité pour vos appels et votre musique.',
      shortDescription: 'Casque Bluetooth sans fil',
      price: 45000,
      sku: 'CB-001',
      stock: 18,
      lowStockThreshold: 5,
      categorySlug: 'audio',
      images: JSON.stringify(['/products/casque-bluetooth.jpg']),
      thumbnail: '/products/casque-bluetooth.jpg'
    },
    {
      name: 'Disque Dur Externe 1TB',
      slug: 'disque-dur-externe-1tb',
      description: 'Disque dur externe portable, 1TB de stockage, USB 3.0, design compact. Sauvegarde fiable pour tous vos fichiers importants.',
      shortDescription: 'Disque dur externe 1TB',
      price: 65000,
      sku: 'DD1TB-001',
      stock: 8,
      lowStockThreshold: 2,
      categorySlug: 'stockage',
      images: JSON.stringify(['/products/disque-dur-1tb.jpg']),
      thumbnail: '/products/disque-dur-1tb.jpg'
    }
  ]

  for (const product of products) {
    const category = createdCategories.find(c => c.slug === product.categorySlug)
    if (!category) continue

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        shortDescription: product.shortDescription,
        price: product.price,
        sku: product.sku,
        stock: product.stock,
        lowStockThreshold: product.lowStockThreshold,
        categoryId: category.id,
        images: product.images,
        thumbnail: product.thumbnail,
        status: 'ACTIVE',
        isActive: true
      }
    })
  }

  console.log(`✅ Created ${products.length} products`)

  // Create sample article
  console.log('📰 Creating sample article...')
  await prisma.article.upsert({
    where: { slug: 'bienvenue-sur-johnnylaqualite' },
    update: {},
    create: {
      title: 'Bienvenue sur JohnnyLaQualité !',
      slug: 'bienvenue-sur-johnnylaqualite',
      content: `
        <h2>Votre partenaire de confiance pour tous vos accessoires informatiques</h2>
        <p>Chez JohnnyLaQualité, nous nous engageons à vous offrir les meilleurs accessoires informatiques à des prix compétitifs. Notre équipe est là pour vous conseiller et vous accompagner dans vos choix.</p>
        <h3>Nos services :</h3>
        <ul>
          <li>✅ Qualité garantie sur tous nos produits</li>
          <li>🚚 Livraison rapide sur le campus et en ville</li>
          <li>💬 Support client via WhatsApp</li>
          <li>💰 Prix imbattables</li>
        </ul>
        <p>N'hésitez pas à nous contacter pour toute question !</p>
      `,
      excerpt: 'Découvrez JohnnyLaQualité, votre partenaire de confiance pour tous vos accessoires informatiques à Yaoundé.',
      type: 'GENERAL',
      status: 'PUBLISHED',
      isPublished: true,
      publishedAt: new Date(),
      authorId: superAdmin.id,
      featuredImage: '/products/johnnylaqualite-welcome.jpg'
    }
  })

  console.log('✅ Created sample article')

  console.log('🎉 Seeding completed successfully!')
  console.log('\n📋 Default credentials:')
  console.log('Email: admin@johnnylaqualite.com')
  console.log('Password: admin123')
  console.log('\n⚠️  Please change the default password after first login!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })










