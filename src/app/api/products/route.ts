import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withRateLimitApp, withAuthApp } from '@/lib/middleware-app'
import { Permission } from '@/lib/permissions'
import { calculatePricing } from '@/lib/pricing'

// GET /api/products - Récupérer tous les produits
export async function GET(request: NextRequest) {
  return withRateLimitApp(async (req: NextRequest) => {
    try {
      const { searchParams } = new URL(req.url)
      const page = parseInt(searchParams.get('page') || '1')
      const limit = parseInt(searchParams.get('limit') || '10')
      const category = searchParams.get('category')
      const search = searchParams.get('search')
      const status = searchParams.get('status')
      const isActive = searchParams.get('isActive')

      const skip = (page - 1) * limit

      // Construire les filtres
      const where: any = {}

      if (category && category !== 'all') {
        const categoryRecord = await prisma.category.findUnique({
          where: { slug: category }
        })
        if (categoryRecord) {
          where.categoryId = categoryRecord.id
        }
      }

      if (search) {
        where.OR = [
          { name: { contains: search } },
          { description: { contains: search } },
          { shortDescription: { contains: search } }
        ]
      }

      if (status) {
        where.status = status
      }

      if (isActive !== null && isActive !== undefined) {
        where.isActive = isActive === 'true'
      }

      // Récupérer les produits avec pagination
      const [products, total] = await Promise.all([
        prisma.product.findMany({
          where,
          include: {
            category: true
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit
        }),
        prisma.product.count({ where })
      ])

      // Parser les images JSON pour chaque produit
      const productsWithParsedImages = products.map(product => ({
        ...product,
        images: product.images ? JSON.parse(product.images) : []
      }))

      return NextResponse.json({
        products: productsWithParsedImages,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      })
    } catch (error) {
      console.error('Error fetching products:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des produits' },
        { status: 500 }
      )
    }
  })(request)
}

// POST /api/products - Créer un nouveau produit
export async function POST(request: NextRequest) {
  return withRateLimitApp(withAuthApp(async (req: NextRequest) => {
    try {
      const body = await req.json()
      
      const {
        name,
        description,
        shortDescription,
        price,
        comparePrice,
        costPrice,
        stock,
        lowStockThreshold,
        trackStock,
        status,
        isActive,
        isFeatured,
        metaTitle,
        metaDescription,
        categoryId,
        images,
        thumbnail
      } = body

      // Validation des champs requis
      if (!name || !price || !categoryId) {
        return NextResponse.json(
          { error: 'Nom, prix et catégorie sont requis' },
          { status: 400 }
        )
      }

      // Calculer les prix et bénéfices selon la logique métier
      let pricingData = null
      if (costPrice && price) {
        pricingData = calculatePricing(parseFloat(costPrice), parseFloat(price))
      }

      // Vérifier que la catégorie existe
      const category = await prisma.category.findUnique({
        where: { id: categoryId }
      })

      if (!category) {
        return NextResponse.json(
          { error: 'Catégorie non trouvée' },
          { status: 404 }
        )
      }

      // Générer un slug unique
      const baseSlug = name.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      
      let slug = baseSlug
      let counter = 1
      
      while (await prisma.product.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${counter}`
        counter++
      }

      // Créer le produit
      const product = await prisma.product.create({
        data: {
          name,
          slug,
          description,
          shortDescription,
          price: parseFloat(price),
          comparePrice: comparePrice ? parseFloat(comparePrice) : null,
          costPrice: costPrice ? parseFloat(costPrice) : null,
          acquisitionCost: pricingData?.acquisitionCost || null,
          profit: pricingData?.profit || null,
          netProfit: pricingData?.netProfit || null,
          godWorkDonation: pricingData?.godWorkDonation || null,
          stock: parseInt(stock) || 0,
          lowStockThreshold: parseInt(lowStockThreshold) || 5,
          trackStock: trackStock !== false,
          status: status || 'published',
          isActive: isActive !== false,
          isFeatured: isFeatured === true,
          metaTitle,
          metaDescription,
          categoryId,
          images: JSON.stringify(images || []),
          thumbnail
        },
        include: {
          category: true
        }
      })

      return NextResponse.json({
        product,
        message: 'Produit créé avec succès'
      }, { status: 201 })
    } catch (error: any) {
      console.error('Error creating product:', error)
      
      // Gestion spécifique des erreurs de contrainte unique
      if (error.code === 'P2002') {
        const field = error.meta?.target?.[0]
        if (field === 'slug') {
          return NextResponse.json(
            { error: 'Ce slug existe déjà. Veuillez en utiliser un autre.' },
            { status: 400 }
          )
        }
      }
      
      return NextResponse.json(
        { error: 'Erreur lors de la création du produit' },
        { status: 500 }
      )
    }
  }, Permission.PRODUCTS_CREATE))(request)
}
