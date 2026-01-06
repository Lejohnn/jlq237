import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Edit, Trash2, Eye, Package, Calendar, Hash } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { prisma } from '@/lib/db'
import { DeleteCategoryButton } from '@/components/admin/DeleteCategoryButton'

interface AdminCategoryPageProps {
  params: {
    id: string
  }
}

async function getCategory(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          products: true
        }
      }
    },
  })
  return category
}

async function getCategoryProducts(categoryId: string) {
  const products = await prisma.product.findMany({
    where: { categoryId },
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      stock: true,
      isActive: true,
      status: true,
      thumbnail: true,
      createdAt: true
    },
    orderBy: { createdAt: 'desc' },
    take: 10 // Limiter à 10 produits récents
  })
  return products
}

export default async function AdminCategoryPage({ params }: AdminCategoryPageProps) {
  const resolvedParams = await params
  const category = await getCategory(resolvedParams.id)

  if (!category) {
    notFound()
  }

  const products = await getCategoryProducts(category.id)

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/admin/categories"
            className="inline-flex items-center text-[#81ae45] hover:text-[#6d9438] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour aux catégories
          </Link>
          <div className="flex space-x-2">
            <Button asChild variant="outline">
              <Link href={`/products?category=${category.slug}`} target="_blank">
                <Eye className="w-4 h-4 mr-2" /> Voir public
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/admin/categories/${category.id}/edit`}>
                <Edit className="w-4 h-4 mr-2" /> Modifier
              </Link>
            </Button>
            <DeleteCategoryButton
              categoryId={category.id}
              categoryName={category.name}
            />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-6">{category.name}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Category Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                  {category.image && (
                    <div className="relative w-full md:w-1/3 aspect-square rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 space-y-4">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-800 mb-2">Détails de la catégorie</h2>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={category.isActive ? 'success' : 'destructive'}>
                          {category.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="secondary">
                          {category._count.products} produit(s)
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-md font-medium text-gray-700 mb-1">Description</h3>
                      <p className="text-gray-600">
                        {category.description || 'Aucune description'}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-md font-medium text-gray-700 mb-1">Slug</h3>
                      <p className="text-gray-600 font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                        {category.slug}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Products */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Produits récents</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {products.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Aucun produit dans cette catégorie</p>
                    <p className="text-sm">Les produits ajoutés à cette catégorie apparaîtront ici</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {products.map((product) => (
                      <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          {product.thumbnail && (
                            <div className="relative w-10 h-10 rounded overflow-hidden bg-gray-200">
                              <Image
                                src={product.thumbnail}
                                alt={product.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900">{product.name}</p>
                            <p className="text-sm text-gray-500">
                              Stock: {product.stock} • {product.price.toLocaleString()} FCFA
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={product.isActive ? 'success' : 'destructive'}>
                            {product.isActive ? 'Actif' : 'Inactif'}
                          </Badge>
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/admin/products/${product.id}`}>
                              Voir
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                    {category._count.products > 10 && (
                      <div className="text-center pt-4">
                        <Button asChild variant="outline">
                          <Link href={`/admin/products?category=${category.slug}`}>
                            Voir tous les produits ({category._count.products})
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar with Stats */}
          <div className="lg:col-span-1 space-y-6">
            {/* Category Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Package className="w-5 h-5 mr-2 text-gray-700" /> Statistiques
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Total produits</p>
                  <p className="text-2xl font-bold text-[#81ae45]">{category._count.products}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Ordre d'affichage</p>
                  <p className="text-gray-600">{category.sortOrder}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Statut</p>
                  <Badge variant={category.isActive ? 'success' : 'destructive'}>
                    {category.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Category Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Calendar className="w-5 h-5 mr-2 text-gray-700" /> Informations
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Créé le</p>
                  <p className="text-gray-600">{new Date(category.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Mis à jour le</p>
                  <p className="text-gray-600">{new Date(category.updatedAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">ID</p>
                  <p className="text-gray-600 font-mono text-xs">{category.id}</p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <Button asChild className="w-full">
                  <Link href={`/admin/products/new?category=${category.id}`}>
                    <Package className="w-4 h-4 mr-2" />
                    Ajouter un produit
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href={`/admin/categories/${category.id}/edit`}>
                    <Edit className="w-4 h-4 mr-2" />
                    Modifier la catégorie
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href={`/products?category=${category.slug}`} target="_blank">
                    <Eye className="w-4 h-4 mr-2" />
                    Voir sur le site
                  </Link>
                </Button>
                <div className="pt-2 border-t">
                  <DeleteCategoryButton 
                    categoryId={category.id} 
                    categoryName={category.name} 
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
