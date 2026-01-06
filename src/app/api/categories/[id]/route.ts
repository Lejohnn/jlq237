import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withRateLimitApp, withAuthApp } from '@/lib/middleware-app'
import { Permission } from '@/lib/permissions'

// GET /api/categories/[id] - Récupérer une catégorie par ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withRateLimitApp(async (req: NextRequest) => {
    try {
      const { id } = await params
      
      const category = await prisma.category.findUnique({
        where: { id },
        include: {
          products: {
            where: { isActive: true },
            select: {
              id: true,
              name: true,
              price: true,
              stock: true,
              thumbnail: true,
              status: true
            }
          }
        }
      })

      if (!category) {
        return NextResponse.json(
          { error: 'Catégorie non trouvée' },
          { status: 404 }
        )
      }

      return NextResponse.json({ category })
    } catch (error) {
      console.error('Error fetching category:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération de la catégorie' },
        { status: 500 }
      )
    }
  })(request)
}

// PUT /api/categories/[id] - Mettre à jour une catégorie
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withRateLimitApp(withAuthApp(async (req: NextRequest) => {
    try {
      const { id } = await params
      const body = await req.json()

      // Vérifier que la catégorie existe
      const existingCategory = await prisma.category.findUnique({
        where: { id }
      })

      if (!existingCategory) {
        return NextResponse.json(
          { error: 'Catégorie non trouvée' },
          { status: 404 }
        )
      }

      const {
        name,
        description,
        image,
        isActive,
        sortOrder
      } = body

      // Générer un nouveau slug si le nom a changé
      let slug = existingCategory.slug
      if (name && name !== existingCategory.name) {
        const baseSlug = name.toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
        
        let newSlug = baseSlug
        let counter = 1
        
        while (await prisma.category.findUnique({ 
          where: { 
            slug: newSlug,
            NOT: { id }
          } 
        })) {
          newSlug = `${baseSlug}-${counter}`
          counter++
        }
        slug = newSlug
      }

      // Mettre à jour la catégorie
      const updatedCategory = await prisma.category.update({
        where: { id },
        data: {
          ...(name && { name, slug }),
          ...(description !== undefined && { description }),
          ...(image !== undefined && { image }),
          ...(isActive !== undefined && { isActive }),
          ...(sortOrder !== undefined && { sortOrder: parseInt(sortOrder) })
        }
      })

      return NextResponse.json({
        category: updatedCategory,
        message: 'Catégorie mise à jour avec succès'
      })
    } catch (error) {
      console.error('Error updating category:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour de la catégorie' },
        { status: 500 }
      )
    }
  }, Permission.CATEGORIES_UPDATE))(request)
}

// DELETE /api/categories/[id] - Supprimer une catégorie
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withRateLimitApp(withAuthApp(async (req: NextRequest) => {
    try {
      const { id } = await params

      // Vérifier que la catégorie existe
      const existingCategory = await prisma.category.findUnique({
        where: { id },
        include: {
          products: true
        }
      })

      if (!existingCategory) {
        return NextResponse.json(
          { error: 'Catégorie non trouvée' },
          { status: 404 }
        )
      }

      // Vérifier qu'il n'y a pas de produits associés
      if (existingCategory.products.length > 0) {
        return NextResponse.json(
          { error: 'Impossible de supprimer une catégorie qui contient des produits' },
          { status: 400 }
        )
      }

      // Supprimer la catégorie
      await prisma.category.delete({
        where: { id }
      })

      return NextResponse.json({
        message: 'Catégorie supprimée avec succès'
      })
    } catch (error) {
      console.error('Error deleting category:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la suppression de la catégorie' },
        { status: 500 }
      )
    }
  }, Permission.CATEGORIES_DELETE))(request)
}










