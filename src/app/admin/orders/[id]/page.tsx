import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Edit, Package, User, Phone, Mail, MapPin, Calendar, DollarSign, CreditCard } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { OrderStatusUpdater } from '@/components/admin/OrderStatusUpdater'
import { DeleteOrderButton } from '@/components/admin/DeleteOrderButton'
import { prisma } from '@/lib/db'

interface OrderItem {
  id: string
  quantity: number
  price: number
  total: number
  product: {
    id: string
    name: string
    thumbnail?: string
    price: number
  }
}

interface Order {
  id: string
  orderNumber: string
  status: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  subtotal: number
  total: number
  paymentMethod: string
  paymentStatus: string
  shippingAddress?: string
  trackingNumber?: string
  notes?: string
  internalNotes?: string
  createdAt: string
  shippedAt?: string
  deliveredAt?: string
  paidAt?: string
  items: OrderItem[]
  customer?: {
    id: string
    firstName: string
    lastName: string
    email?: string
    phone?: string
    address?: string
  }
  creator?: {
    id: string
    firstName: string
    lastName: string
  }
}

interface AdminOrderPageProps {
  params: {
    id: string
  }
}

async function getOrder(id: string): Promise<Order | null> {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              thumbnail: true,
              price: true
            }
          }
        }
      },
      customer: true,
      creator: {
        select: {
          id: true,
          firstName: true,
          lastName: true
        }
      }
    }
  })

  return order as Order | null
}

export default async function AdminOrderPage({ params }: AdminOrderPageProps) {
  const order = await getOrder(params.id)

  if (!order) {
    notFound()
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { variant: 'warning' as const, label: 'En attente' },
      CONFIRMED: { variant: 'info' as const, label: 'Confirmée' },
      PROCESSING: { variant: 'info' as const, label: 'En cours' },
      SHIPPED: { variant: 'info' as const, label: 'Expédiée' },
      DELIVERED: { variant: 'success' as const, label: 'Livrée' },
      CANCELLED: { variant: 'destructive' as const, label: 'Annulée' }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING

    return (
      <Badge variant={config.variant}>
        {config.label}
      </Badge>
    )
  }

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { variant: 'warning' as const, label: 'En attente' },
      PAID: { variant: 'success' as const, label: 'Payé' },
      FAILED: { variant: 'destructive' as const, label: 'Échoué' },
      REFUNDED: { variant: 'info' as const, label: 'Remboursé' }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING

    return (
      <Badge variant={config.variant}>
        {config.label}
      </Badge>
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/admin/orders"
            className="inline-flex items-center text-[#81ae45] hover:text-[#6d9438] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour aux commandes
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Commande {order.orderNumber}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contenu principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informations de la commande */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="w-5 h-5 mr-2" />
                  Détails de la commande
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Numéro de commande</p>
                    <p className="text-gray-900 font-semibold">{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Statut</p>
                    {getStatusBadge(order.status)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Méthode de paiement</p>
                    <p className="text-gray-900">{order.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Statut du paiement</p>
                    {getPaymentStatusBadge(order.paymentStatus)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Date de création</p>
                    <p className="text-gray-900">{formatDate(order.createdAt)}</p>
                  </div>
                  {order.shippedAt && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Date d'expédition</p>
                      <p className="text-gray-900">{formatDate(order.shippedAt)}</p>
                    </div>
                  )}
                  {order.deliveredAt && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Date de livraison</p>
                      <p className="text-gray-900">{formatDate(order.deliveredAt)}</p>
                    </div>
                  )}
                  {order.paidAt && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Date de paiement</p>
                      <p className="text-gray-900">{formatDate(order.paidAt)}</p>
                    </div>
                  )}
                </div>

                {order.trackingNumber && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Numéro de suivi</p>
                    <p className="text-gray-900 font-mono">{order.trackingNumber}</p>
                  </div>
                )}

                {order.notes && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Notes du client</p>
                    <p className="text-gray-600">{order.notes}</p>
                  </div>
                )}

                {order.internalNotes && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Notes internes</p>
                    <p className="text-gray-600">{order.internalNotes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Articles de la commande */}
            <Card>
              <CardHeader>
                <CardTitle>Articles commandés</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                      {item.product.thumbnail ? (
                        <div className="relative w-16 h-16 rounded-md overflow-hidden">
                          <Image
                            src={item.product.thumbnail}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded-md flex items-center justify-center">
                          <Package className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                      
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{item.product.name}</h4>
                        <p className="text-sm text-gray-500">Prix unitaire: {formatCurrency(item.price)}</p>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-medium text-gray-900">Quantité: {item.quantity}</p>
                        <p className="text-sm text-gray-500">Total: {formatCurrency(item.total)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Informations client */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Informations client
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700">Nom</p>
                  <p className="text-gray-900">{order.customerName}</p>
                </div>
                
                <div className="flex items-center">
                  <Phone className="w-4 h-4 text-gray-400 mr-2" />
                  <p className="text-gray-900">{order.customerPhone}</p>
                </div>
                
                {order.customerEmail && (
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 text-gray-400 mr-2" />
                    <p className="text-gray-900">{order.customerEmail}</p>
                  </div>
                )}
                
                {order.shippingAddress && (
                  <div className="flex items-start">
                    <MapPin className="w-4 h-4 text-gray-400 mr-2 mt-1" />
                    <p className="text-gray-900">{order.shippingAddress}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Résumé financier */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Résumé financier
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between">
                  <p className="text-gray-600">Sous-total</p>
                  <p className="font-medium">{formatCurrency(order.subtotal)}</p>
                </div>
                
                <div className="flex justify-between">
                  <p className="text-gray-600">Taxes</p>
                  <p className="font-medium">{formatCurrency(0)}</p>
                </div>
                
                <div className="flex justify-between">
                  <p className="text-gray-600">Frais de port</p>
                  <p className="font-medium">{formatCurrency(0)}</p>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between">
                    <p className="text-lg font-semibold text-gray-900">Total</p>
                    <p className="text-lg font-semibold text-[#81ae45]">{formatCurrency(order.total)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Gestion rapide des statuts */}
            <Card>
              <CardHeader>
                <CardTitle>Gestion des statuts</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <OrderStatusUpdater
                  orderId={order.id}
                  currentStatus={order.status}
                  currentPaymentStatus={order.paymentStatus}
                  onStatusUpdate={(newStatus, newPaymentStatus) => {
                    // Mise à jour optimiste de l'état local
                    order.status = newStatus
                    if (newPaymentStatus) {
                      order.paymentStatus = newPaymentStatus
                    }
                  }}
                />
              </CardContent>
            </Card>

            {/* Actions rapides */}
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <Button asChild className="w-full">
                  <Link href={`/admin/orders/${order.id}/edit`}>
                    <Edit className="w-4 h-4 mr-2" />
                    Modifier la commande
                  </Link>
                </Button>
                
                <Button asChild variant="outline" className="w-full">
                  <Link href={`https://wa.me/${order.customerPhone.replace(/\D/g, '')}?text=Bonjour, concernant votre commande ${order.orderNumber}`} target="_blank">
                    <Phone className="w-4 h-4 mr-2" />
                    Contacter sur WhatsApp
                  </Link>
                </Button>
                
                <Button asChild variant="outline" className="w-full">
                  <Link href={`/products?search=${order.items[0]?.product.name}`} target="_blank">
                    <Package className="w-4 h-4 mr-2" />
                    Voir les produits
                  </Link>
                </Button>

                <div className="pt-3 border-t">
                  <DeleteOrderButton
                    orderId={order.id}
                    orderNumber={order.orderNumber}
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



