import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Edit, Trash2, Eye, Package, AlertTriangle, CheckCircle, XCircle, DollarSign, Percent, TrendingUp } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { prisma } from '@/lib/db'
import { formatPrice } from '@/lib/utils'
import { getUserWithRole } from '@/lib/auth'
import { hasPermission } from '@/lib/permissions'
import { Permission } from '@/lib/permissions'
import { cookies } from 'next/headers'
import { DeleteProductButton } from '@/components/admin/DeleteProductButton'

interface AdminProductPageProps {
  params: {
    id: string
  }
}

async function getProduct(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
    },
  })
  return product
}


export default async function AdminProductPage({ params }: AdminProductPageProps) {
  const resolvedParams = await params
  const product = await getProduct(resolvedParams.id)

  if (!product) {
    notFound()
  }

  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  const user = token ? await getUserWithRole(token) : null
  const canViewFinancials = user && hasPermission(user.permissions, Permission.ViewFinancials)

  const images = product.images ? JSON.parse(product.images) : []
  const mainImage = product.thumbnail || (images.length > 0 ? images[0] : null)

  const stockStatus = product.stock <= product.lowStockThreshold
    ? (product.stock > 0 ? 'low' : 'out_of_stock')
    : 'in_stock'

  const getStockBadgeVariant = () => {
    if (stockStatus === 'out_of_stock') return 'destructive'
    if (stockStatus === 'low') return 'warning'
    return 'success'
  }

  const getStockStatusText = () => {
    if (stockStatus === 'out_of_stock') return 'Rupture de stock'
    if (stockStatus === 'low') return `Stock faible (${product.stock} restants)`
    return 'En stock'
  }

  const getStockIcon = () => {
    if (stockStatus === 'out_of_stock') return <XCircle className="w-4 h-4" />
    if (stockStatus === 'low') return <AlertTriangle className="w-4 h-4" />
    return <CheckCircle className="w-4 h-4" />
  }

  const calculateMargin = (price: number, cost: number) => {
    if (cost === 0) return 0
    return ((price - cost) / price) * 100
  }

  const grossMargin = product.costPrice ? calculateMargin(product.price, product.costPrice) : 0
  const netMargin = product.netProfit && product.price ? calculateMargin(product.price, product.price - product.netProfit) : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/admin/products"
            className="inline-flex items-center text-[#81ae45] hover:text-[#6d9438] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour à la gestion des produits
          </Link>
          <div className="flex space-x-2">
            <Button asChild variant="outline">
              <Link href={`/products/${product.id}`} target="_blank">
                <Eye className="w-4 h-4 mr-2" /> Voir public
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/admin/products/${product.id}/edit`}>
                <Edit className="w-4 h-4 mr-2" /> Modifier
              </Link>
            </Button>
            <DeleteProductButton 
              productId={product.id} 
              productName={product.name} 
            />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-6">{product.name}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Product Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="relative w-full md:w-1/3 aspect-square rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center p-4">
                    {mainImage ? (
                      <Image
                        src={mainImage}
                        alt={product.name}
                        fill
                        className="object-contain"
                      />
                    ) : (
                      <span className="text-gray-400">Pas d'image</span>
                    )}
                  </div>
                  <div className="flex-1 space-y-4">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-800 mb-2">Détails du produit</h2>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">{product.category?.name || 'Non catégorisé'}</Badge>
                        <Badge variant={product.isActive ? 'success' : 'destructive'}>
                          {product.isActive ? 'Actif' : 'Inactif'}
                        </Badge>
                        <Badge variant="default">
                          {product.status === 'published' ? 'Publié' : product.status === 'draft' ? 'Brouillon' : 'Archivé'}
                        </Badge>
                        {product.isFeatured && <Badge variant="default">En vedette</Badge>}
                      </div>
                      <p className="text-4xl font-bold text-[#81ae45] mb-2">{formatPrice(product.price)}</p>
                      {product.comparePrice && product.comparePrice > product.price && (
                        <p className="text-lg text-gray-500 line-through">{formatPrice(product.comparePrice)}</p>
                      )}
                    </div>
                    <div>
                      <h3 className="text-md font-medium text-gray-700 mb-1">Description courte</h3>
                      <p className="text-gray-600">{product.shortDescription || 'N/A'}</p>
                    </div>
                    <div>
                      <h3 className="text-md font-medium text-gray-700 mb-1">Description complète</h3>
                      <div className="text-gray-600 prose max-w-none" dangerouslySetInnerHTML={{ __html: product.description || 'N/A' }} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* SEO Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Informations SEO</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Meta Title</p>
                    <p className="text-gray-600">{product.metaTitle || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Meta Description</p>
                    <p className="text-gray-600">{product.metaDescription || 'N/A'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar with Metrics */}
          <div className="lg:col-span-1 space-y-6">
            {/* Stock Management */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Package className="w-5 h-5 mr-2 text-gray-700" /> Gestion du Stock
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Stock Actuel</p>
                  <Badge variant={getStockBadgeVariant()} className="flex items-center gap-1">
                    {getStockIcon()} {product.stock} {product.stock > 1 ? 'unités' : 'unité'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Seuil d'alerte</p>
                  <p className="text-gray-600">{product.lowStockThreshold} unités</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Suivi du stock</p>
                  <Badge variant={product.trackStock ? 'success' : 'destructive'}>
                    {product.trackStock ? 'Activé' : 'Désactivé'}
                  </Badge>
                </div>
                {stockStatus !== 'in_stock' && (
                  <div className="text-sm text-red-600 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" /> {getStockStatusText()}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Financial Details */}
            {canViewFinancials && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <DollarSign className="w-5 h-5 mr-2 text-gray-700" /> Détails Financiers
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700">Prix d'achat brut</p>
                    <p className="text-gray-600">{formatPrice(product.costPrice || 0)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700">Coût d'acquisition</p>
                    <p className="text-orange-600 font-semibold">{formatPrice(product.acquisitionCost || 0)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700">Bénéfice brut</p>
                    <p className="text-green-600 font-semibold">{formatPrice(product.profit || 0)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700">Œuvre de Dieu (30%)</p>
                    <p className="text-blue-600 font-semibold">{formatPrice(product.godWorkDonation || 0)}</p>
                  </div>
                  <div className="flex items-center justify-between border-t pt-4 mt-4">
                    <p className="text-lg font-bold text-gray-800">Bénéfice net</p>
                    <p className="text-lg font-bold text-green-700">{formatPrice(product.netProfit || 0)}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* General Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-gray-700" /> Statistiques
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Valeur du stock</p>
                  <p className="text-gray-600">{formatPrice(product.stock * product.price)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Marge brute</p>
                  <p className="text-gray-600">{grossMargin.toFixed(2)}%</p>
                </div>
                {canViewFinancials && (
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700">Marge nette</p>
                    <p className="text-gray-600">{netMargin.toFixed(2)}%</p>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Créé le</p>
                  <p className="text-gray-600">{new Date(product.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Mis à jour le</p>
                  <p className="text-gray-600">{new Date(product.updatedAt).toLocaleDateString()}</p>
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