import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withRateLimitApp, withAuthApp } from '@/lib/middleware-app'
import { Permission } from '@/lib/permissions'

// GET /api/products/[id] - Récupérer un produit par ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withRateLimitApp(async (req: NextRequest) => {
    try {
      const { id } = await params
      
      const product = await prisma.product.findUnique({
        where: { id },
        include: {
          category: true
        }
      })

      if (!product) {
        return NextResponse.json(
          { error: 'Produit non trouvé' },
          { status: 404 }
        )
      }

      // Parser les images JSON
      const productWithParsedImages = {
        ...product,
        images: product.images ? JSON.parse(product.images) : []
      }

      return NextResponse.json({ product: productWithParsedImages })
    } catch (error) {
      console.error('Error fetching product:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération du produit' },
        { status: 500 }
      )
    }
  })(request)
}

// PUT /api/products/[id] - Mettre à jour un produit
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withRateLimitApp(withAuthApp(async (req: NextRequest) => {
    try {
      const { id } = await params
      const body = await req.json()

      // Vérifier que le produit existe
      const existingProduct = await prisma.product.findUnique({
        where: { id }
      })

      if (!existingProduct) {
        return NextResponse.json(
          { error: 'Produit non trouvé' },
          { status: 404 }
        )
      }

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

      // Vérifier que la catégorie existe si fournie
      if (categoryId) {
        const category = await prisma.category.findUnique({
          where: { id: categoryId }
        })

        if (!category) {
          return NextResponse.json(
            { error: 'Catégorie non trouvée' },
            { status: 404 }
          )
        }
      }

      // Générer un nouveau slug si le nom a changé
      let slug = existingProduct.slug
      if (name && name !== existingProduct.name) {
        const baseSlug = name.toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
        
        let newSlug = baseSlug
        let counter = 1
        
        while (await prisma.product.findUnique({ 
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

      // Mettre à jour le produit
      const updatedProduct = await prisma.product.update({
        where: { id },
        data: {
          ...(name && { name, slug }),
          ...(description !== undefined && { description }),
          ...(shortDescription !== undefined && { shortDescription }),
          ...(price !== undefined && { price: parseFloat(price) }),
          ...(comparePrice !== undefined && { comparePrice: comparePrice ? parseFloat(comparePrice) : null }),
          ...(costPrice !== undefined && { costPrice: costPrice ? parseFloat(costPrice) : null }),
          ...(stock !== undefined && { stock: parseInt(stock) }),
          ...(lowStockThreshold !== undefined && { lowStockThreshold: parseInt(lowStockThreshold) }),
          ...(trackStock !== undefined && { trackStock }),
          ...(status !== undefined && { status }),
          ...(isActive !== undefined && { isActive }),
          ...(isFeatured !== undefined && { isFeatured }),
          ...(metaTitle !== undefined && { metaTitle }),
          ...(metaDescription !== undefined && { metaDescription }),
          ...(categoryId && { categoryId }),
          ...(images !== undefined && { images: JSON.stringify(images) }),
          ...(thumbnail !== undefined && { thumbnail })
        },
        include: {
          category: true
        }
      })

      // Parser les images JSON
      const updatedProductWithParsedImages = {
        ...updatedProduct,
        images: updatedProduct.images ? JSON.parse(updatedProduct.images) : []
      }

      return NextResponse.json({
        product: updatedProductWithParsedImages,
        message: 'Produit mis à jour avec succès'
      })
    } catch (error) {
      console.error('Error updating product:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour du produit' },
        { status: 500 }
      )
    }
  }, Permission.PRODUCTS_UPDATE))(request)
}

// DELETE /api/products/[id] - Supprimer un produit
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withRateLimitApp(withAuthApp(async (req: NextRequest) => {
    try {
      const { id } = await params

      // Vérifier que le produit existe
      const existingProduct = await prisma.product.findUnique({
        where: { id }
      })

      if (!existingProduct) {
        return NextResponse.json(
          { error: 'Produit non trouvé' },
          { status: 404 }
        )
      }

      // Supprimer le produit
      await prisma.product.delete({
        where: { id }
      })

      return NextResponse.json({
        message: 'Produit supprimé avec succès'
      })
    } catch (error) {
      console.error('Error deleting product:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la suppression du produit' },
        { status: 500 }
      )
    }
  }, Permission.PRODUCTS_DELETE))(request)
}
