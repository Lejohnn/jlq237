'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Save, Loader2, Package, User, Phone, Mail, MapPin } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { toast } from 'sonner'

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
  items: OrderItem[]
}

interface EditOrderPageProps {
  params: {
    id: string
  }
}

export default function EditOrderPage({ params }: EditOrderPageProps) {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    status: '',
    paymentStatus: '',
    paymentMethod: '',
    shippingAddress: '',
    trackingNumber: '',
    notes: '',
    internalNotes: ''
  })
  const router = useRouter()

  useEffect(() => {
    loadOrder()
  }, [params.id])

  const loadOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${params.id}`)
      if (response.ok) {
        const orderData = await response.json()
        setOrder(orderData)
        setFormData({
          status: orderData.status,
          paymentStatus: orderData.paymentStatus,
          paymentMethod: orderData.paymentMethod,
          shippingAddress: orderData.shippingAddress || '',
          trackingNumber: orderData.trackingNumber || '',
          notes: orderData.notes || '',
          internalNotes: orderData.internalNotes || ''
        })
      } else {
        toast.error('Erreur lors du chargement de la commande')
        router.push('/admin/orders')
      }
    } catch (error) {
      console.error('Error loading order:', error)
      toast.error('Erreur lors du chargement de la commande')
      router.push('/admin/orders')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const response = await fetch(`/api/orders/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        toast.success('Commande mise à jour avec succès !')
        router.push(`/admin/orders/${params.id}`)
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Erreur lors de la mise à jour')
      }
    } catch (error) {
      console.error('Error updating order:', error)
      toast.error('Erreur lors de la mise à jour')
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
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
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { variant: 'warning' as const, label: 'En attente' },
      PAID: { variant: 'success' as const, label: 'Payé' },
      FAILED: { variant: 'destructive' as const, label: 'Échoué' },
      REFUNDED: { variant: 'info' as const, label: 'Remboursé' }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING
    return <Badge variant={config.variant}>{config.label}</Badge>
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#81ae45] mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de la commande...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Commande non trouvée</p>
          <Button onClick={() => router.push('/admin/orders')} className="mt-4">
            Retour aux commandes
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => router.push(`/admin/orders/${params.id}`)}
            className="inline-flex items-center text-[#81ae45] hover:text-[#6d9438] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour à la commande
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Modifier Commande {order.orderNumber}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulaire principal */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Informations de la commande</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Statut de la commande */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="status">Statut de la commande</Label>
                      <select
                        id="status"
                        value={formData.status}
                        onChange={(e) => handleInputChange('status', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#81ae45] focus:border-transparent"
                      >
                        <option value="PENDING">En attente</option>
                        <option value="CONFIRMED">Confirmée</option>
                        <option value="PROCESSING">En cours</option>
                        <option value="SHIPPED">Expédiée</option>
                        <option value="DELIVERED">Livrée</option>
                        <option value="CANCELLED">Annulée</option>
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="paymentStatus">Statut du paiement</Label>
                      <select
                        id="paymentStatus"
                        value={formData.paymentStatus}
                        onChange={(e) => handleInputChange('paymentStatus', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#81ae45] focus:border-transparent"
                      >
                        <option value="PENDING">En attente</option>
                        <option value="PAID">Payé</option>
                        <option value="FAILED">Échoué</option>
                        <option value="REFUNDED">Remboursé</option>
                      </select>
                    </div>
                  </div>

                  {/* Méthode de paiement */}
                  <div>
                    <Label htmlFor="paymentMethod">Méthode de paiement</Label>
                    <select
                      id="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#81ae45] focus:border-transparent"
                    >
                      <option value="CASH">Espèces</option>
                      <option value="MOBILE_MONEY">Mobile Money</option>
                      <option value="BANK_TRANSFER">Virement bancaire</option>
                      <option value="CARD">Carte bancaire</option>
                    </select>
                  </div>

                  {/* Adresse de livraison */}
                  <div>
                    <Label htmlFor="shippingAddress">Adresse de livraison</Label>
                    <Textarea
                      id="shippingAddress"
                      value={formData.shippingAddress}
                      onChange={(e) => handleInputChange('shippingAddress', e.target.value)}
                      placeholder="Adresse complète de livraison..."
                      rows={3}
                    />
                  </div>

                  {/* Numéro de suivi */}
                  <div>
                    <Label htmlFor="trackingNumber">Numéro de suivi</Label>
                    <Input
                      id="trackingNumber"
                      value={formData.trackingNumber}
                      onChange={(e) => handleInputChange('trackingNumber', e.target.value)}
                      placeholder="Numéro de suivi de la livraison..."
                    />
                  </div>

                  {/* Notes du client */}
                  <div>
                    <Label htmlFor="notes">Notes du client</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      placeholder="Notes ou commentaires du client..."
                      rows={3}
                    />
                  </div>

                  {/* Notes internes */}
                  <div>
                    <Label htmlFor="internalNotes">Notes internes</Label>
                    <Textarea
                      id="internalNotes"
                      value={formData.internalNotes}
                      onChange={(e) => handleInputChange('internalNotes', e.target.value)}
                      placeholder="Notes internes pour l'équipe..."
                      rows={3}
                    />
                  </div>

                  {/* Boutons d'action */}
                  <div className="flex items-center justify-between pt-6 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push(`/admin/orders/${params.id}`)}
                      disabled={saving}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="submit"
                      disabled={saving}
                      className="bg-[#81ae45] hover:bg-[#6d9438] text-white"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="animate-spin h-4 w-4 mr-2" />
                          Sauvegarde...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Sauvegarder
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar avec informations */}
          <div className="lg:col-span-1 space-y-6">
            {/* Informations client */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Client
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center">
                  <User className="w-4 h-4 text-gray-400 mr-2" />
                  <span className="text-gray-900">{order.customerName}</span>
                </div>
                <div className="flex items-center">
                  <Phone className="w-4 h-4 text-gray-400 mr-2" />
                  <span className="text-gray-900">{order.customerPhone}</span>
                </div>
                {order.customerEmail && (
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-gray-900">{order.customerEmail}</span>
                  </div>
                )}
                {order.shippingAddress && (
                  <div className="flex items-start">
                    <MapPin className="w-4 h-4 text-gray-400 mr-2 mt-1" />
                    <span className="text-gray-900 text-sm">{order.shippingAddress}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Résumé de la commande */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="w-5 h-5 mr-2" />
                  Résumé
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Numéro</span>
                  <span className="font-medium">{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Statut</span>
                  {getStatusBadge(order.status)}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Paiement</span>
                  {getPaymentStatusBadge(order.paymentStatus)}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Articles</span>
                  <span className="font-medium">{order.items.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total</span>
                  <span className="font-bold text-[#81ae45]">{formatCurrency(order.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Créé le</span>
                  <span className="text-sm">{formatDate(order.createdAt)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Actions rapides */}
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <Button
                  asChild
                  variant="outline"
                  className="w-full"
                >
                  <a href={`https://wa.me/${order.customerPhone.replace(/\D/g, '')}?text=Bonjour, concernant votre commande ${order.orderNumber}`} target="_blank">
                    <Phone className="w-4 h-4 mr-2" />
                    Contacter sur WhatsApp
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full"
                >
                  <a href={`/admin/orders/${params.id}`}>
                    <Package className="w-4 h-4 mr-2" />
                    Voir la commande
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}







