import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withRateLimitApp, withAuthApp } from '@/lib/middleware-app'
import { Permission } from '@/lib/permissions'

// GET /api/categories - Récupérer toutes les catégories
export async function GET(request: NextRequest) {
  return withRateLimitApp(async (req: NextRequest) => {
    try {
      const { searchParams } = new URL(req.url)
      const includeProducts = searchParams.get('includeProducts') === 'true'
      const isActive = searchParams.get('isActive')

      const where: any = {}
      if (isActive !== null && isActive !== undefined) {
        where.isActive = isActive === 'true'
      }

      const categories = await prisma.category.findMany({
        where,
        include: {
          _count: {
            select: {
              products: true
            }
          },
          ...(includeProducts ? {
            products: {
              where: { isActive: true },
              select: {
                id: true,
                name: true,
                price: true,
                stock: true,
                thumbnail: true
              }
            }
          } : {})
        },
        orderBy: { sortOrder: 'asc' }
      })

      return NextResponse.json({ categories })
    } catch (error) {
      console.error('Error fetching categories:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des catégories' },
        { status: 500 }
      )
    }
  })(request)
}

// POST /api/categories - Créer une nouvelle catégorie
export async function POST(request: NextRequest) {
  return withRateLimitApp(withAuthApp(async (req: NextRequest) => {
    try {
      const body = await req.json()
      
      const {
        name,
        description,
        image,
        isActive,
        sortOrder
      } = body

      // Validation des champs requis
      if (!name) {
        return NextResponse.json(
          { error: 'Le nom de la catégorie est requis' },
          { status: 400 }
        )
      }

      // Générer un slug unique
      const baseSlug = name.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      
      let slug = baseSlug
      let counter = 1
      
      while (await prisma.category.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${counter}`
        counter++
      }

      // Créer la catégorie
      const category = await prisma.category.create({
        data: {
          name,
          slug,
          description,
          image,
          isActive: isActive !== false,
          sortOrder: parseInt(sortOrder) || 0
        }
      })

      return NextResponse.json({
        category,
        message: 'Catégorie créée avec succès'
      }, { status: 201 })
    } catch (error) {
      console.error('Error creating category:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la création de la catégorie' },
        { status: 500 }
      )
    }
  }, Permission.CATEGORIES_CREATE))(request)
}
