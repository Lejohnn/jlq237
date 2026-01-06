import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ProductsClient } from '@/components/product/ProductsClient'
import { prisma } from '@/lib/db'
import { generateCaseInsensitiveSearchConditions } from '@/lib/search'

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string
    search?: string
  }>
}

async function getProducts(category?: string, search?: string) {
  const where: any = {
    isActive: true
  }

  if (category && category !== 'all') {
    // Trouver la catégorie par slug
    const categoryRecord = await prisma.category.findUnique({
      where: { slug: category }
    })
    if (categoryRecord) {
      where.categoryId = categoryRecord.id
    }
  }

  if (search) {
    // Recherche insensible à la casse simulée avec SQLite
    const searchConditions = generateCaseInsensitiveSearchConditions(search)
    if (searchConditions.length > 0) {
      where.OR = searchConditions
    }
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      category: true
    },
    orderBy: { createdAt: 'desc' }
  })

  return products
}

async function getCategories() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' }
  })

  return categories
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const resolvedSearchParams = await searchParams
  const [products, categories] = await Promise.all([
    getProducts(resolvedSearchParams.category, resolvedSearchParams.search),
    getCategories()
  ])

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Nos Produits
          </h1>
          <p className="text-gray-600">
            Découvrez notre sélection d'accessoires informatiques de qualité
          </p>
        </div>

        <ProductsClient
          products={products}
          categories={categories}
          initialCategory={resolvedSearchParams.category || 'all'}
          initialSearch={resolvedSearchParams.search || ''}
        />
      </div>

      <Footer />
    </div>
  )
}
