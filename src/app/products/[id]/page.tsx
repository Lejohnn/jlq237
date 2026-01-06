import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { OrderButton } from '@/components/product/OrderButton'
import { WhatsAppOrderButton } from '@/components/order/WhatsAppOrderButton'
import { prisma } from '@/lib/db'
import { formatPrice } from '@/lib/utils'
import { ArrowLeft, Package, Truck, Shield } from 'lucide-react'

interface ProductPageProps {
  params: Promise<{
    id: string
  }>
}

async function getProduct(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true
    }
  })

  return product
}

async function getRelatedProducts(categoryId: string, currentId: string) {
  const products = await prisma.product.findMany({
    where: {
      categoryId,
      isActive: true,
      id: { not: currentId }
    },
    take: 4,
    orderBy: { createdAt: 'desc' },
    include: {
      category: true
    }
  })

  return products
}

export default async function ProductPage({ params }: ProductPageProps) {
  const resolvedParams = await params
  const product = await getProduct(resolvedParams.id)

  if (!product) {
    notFound()
  }

  const relatedProducts = await getRelatedProducts(product.categoryId, resolvedParams.id)

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link 
            href="/products" 
            className="inline-flex items-center text-[#81ae45] hover:text-[#6d9438] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour aux produits
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="space-y-4">
            <div className="aspect-square relative overflow-hidden rounded-lg bg-gray-50">
              {product.thumbnail ? (
                <Image
                  src={product.thumbnail}
                  alt={product.name}
                  fill
                  className="object-contain p-8"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-gray-500 text-lg">Image non disponible</span>
                </div>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">{product.category?.name || 'Non catégorisé'}</Badge>
                <Badge variant={product.stock > 0 ? 'success' : 'destructive'}>
                  {product.stock > 0 ? 'En stock' : 'Rupture'}
                </Badge>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {product.name}
              </h1>
              <div className="text-4xl font-bold text-[#81ae45] mb-4">
                {formatPrice(product.price)}
              </div>
            </div>

            {product.description && (
              <div>
                <h2 className="text-lg font-semibold mb-2">Description</h2>
                <p className="text-gray-600 leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Package className="w-8 h-8 text-[#81ae45] mx-auto mb-2" />
                  <p className="text-sm font-medium">Stock</p>
                  <p className="text-lg font-bold">{product.stock}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Truck className="w-8 h-8 text-[#81ae45] mx-auto mb-2" />
                  <p className="text-sm font-medium">Livraison</p>
                  <p className="text-sm">Rapide</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Shield className="w-8 h-8 text-[#81ae45] mx-auto mb-2" />
                  <p className="text-sm font-medium">Garantie</p>
                  <p className="text-sm">Qualité</p>
                </CardContent>
              </Card>
            </div>

            {/* Order Button */}
            <div className="space-y-4">
              <WhatsAppOrderButton product={product} />
              
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Commande sécurisée via WhatsApp
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              Produits similaires
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <Card key={relatedProduct.id} className="group hover:shadow-lg transition-shadow">
                  <div className="aspect-square relative overflow-hidden rounded-t-lg bg-gray-50">
                    {relatedProduct.thumbnail ? (
                      <Image
                        src={relatedProduct.thumbnail}
                        alt={relatedProduct.name}
                        fill
                        className="object-contain p-4 group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-gray-500 text-sm">Image non disponible</span>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-sm mb-2 line-clamp-2">
                      {relatedProduct.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-[#81ae45]">
                        {formatPrice(relatedProduct.price)}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {relatedProduct.category?.name}
                      </Badge>
                    </div>
                    <Button asChild size="sm" className="w-full mt-3">
                      <Link href={`/products/${relatedProduct.id}`}>
                        Voir le produit
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
