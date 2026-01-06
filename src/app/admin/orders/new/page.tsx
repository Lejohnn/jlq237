'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Save, Loader2, Plus, Minus, Package, User, Phone, Mail, MapPin, ShoppingCart } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { toast } from 'sonner'

interface Product {
  id: string
  name: string
  price: number
  stock: number
  thumbnail?: string
  category: {
    name: string
  }
}

interface OrderItem {
  productId: string
  quantity: number
  price: number
  total: number
}

interface FormData {
  customerName: string
  customerPhone: string
  customerEmail: string
  shippingAddress: string
  paymentMethod: string
  notes: string
  items: OrderItem[]
}

export default function NewOrderPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState<FormData>({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    shippingAddress: '',
    paymentMethod: 'CASH',
    notes: '',
    items: []
  })
  const router = useRouter()

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const response = await fetch('/api/products')
      if (response.ok) {
        const data = await response.json()
        setProducts(data.products || [])
      } else {
        toast.error('Erreur lors du chargement des produits')
      }
    } catch (error) {
      console.error('Error loading products:', error)
      toast.error('Erreur lors du chargement des produits')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const addProductToOrder = (product: Product) => {
    const existingItem = formData.items.find(item => item.productId === product.id)
    
    if (existingItem) {
      // Augmenter la quantité
      updateItemQuantity(product.id, existingItem.quantity + 1)
    } else {
      // Ajouter un nouvel article
      const newItem: OrderItem = {
        productId: product.id,
        quantity: 1,
        price: product.price,
        total: product.price
      }
      setFormData(prev => ({
        ...prev,
        items: [...prev.items, newItem]
      }))
    }
  }

  const updateItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      // Supprimer l'article
      setFormData(prev => ({
        ...prev,
        items: prev.items.filter(item => item.productId !== productId)
      }))
      return
    }

    setFormData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.productId === productId
          ? { ...item, quantity, total: item.price * quantity }
          : item
      )
    }))
  }

  const removeItem = (productId: string) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.productId !== productId)
    }))
  }

  const getProductById = (productId: string) => {
    return products.find(p => p.id === productId)
  }

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + item.total, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.items.length === 0) {
      toast.error('Veuillez ajouter au moins un produit')
      return
    }

    if (!formData.customerName || !formData.customerPhone) {
      toast.error('Nom et téléphone du client sont requis')
      return
    }

    setSaving(true)

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: formData.customerName,
          customerPhone: formData.customerPhone,
          customerEmail: formData.customerEmail || undefined,
          shippingAddress: formData.shippingAddress || undefined,
          paymentMethod: formData.paymentMethod,
          notes: formData.notes || undefined,
          items: formData.items
        }),
      })

      if (response.ok) {
        const order = await response.json()
        toast.success('Commande créée avec succès !')
        router.push(`/admin/orders/${order.id}`)
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Erreur lors de la création de la commande')
      }
    } catch (error) {
      console.error('Error creating order:', error)
      toast.error('Erreur lors de la création de la commande')
    } finally {
      setSaving(false)
    }
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#81ae45] mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des produits...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => router.push('/admin/orders')}
            className="inline-flex items-center text-[#81ae45] hover:text-[#6d9438] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour aux commandes
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Nouvelle Commande</h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Informations client */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="w-5 h-5 mr-2" />
                    Informations client
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div>
                    <Label htmlFor="customerName">Nom complet *</Label>
                    <Input
                      id="customerName"
                      value={formData.customerName}
                      onChange={(e) => handleInputChange('customerName', e.target.value)}
                      placeholder="Nom et prénom du client"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="customerPhone">Téléphone *</Label>
                    <Input
                      id="customerPhone"
                      value={formData.customerPhone}
                      onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                      placeholder="Numéro de téléphone"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="customerEmail">Email</Label>
                    <Input
                      id="customerEmail"
                      type="email"
                      value={formData.customerEmail}
                      onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                      placeholder="Email du client (optionnel)"
                    />
                  </div>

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

                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      placeholder="Notes ou commentaires..."
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sélection des produits */}
            <div className="lg:col-span-2 space-y-6">
              {/* Recherche de produits */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Package className="w-5 h-5 mr-2" />
                    Produits disponibles
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="mb-4">
                    <Input
                      placeholder="Rechercher un produit..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                    {filteredProducts.map((product) => (
                      <div key={product.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900">{product.name}</h4>
                          <Badge variant="outline">{product.category.name}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">Stock: {product.stock}</p>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#81ae45]">{formatCurrency(product.price)}</span>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => addProductToOrder(product)}
                            disabled={product.stock === 0}
                            className="bg-[#81ae45] hover:bg-[#6d9438] text-white"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Articles de la commande */}
              {formData.items.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      Articles de la commande
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {formData.items.map((item) => {
                        const product = getProductById(item.productId)
                        if (!product) return null

                        return (
                          <div key={item.productId} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{product.name}</h4>
                              <p className="text-sm text-gray-600">{formatCurrency(item.price)} chacun</p>
                            </div>
                            
                            <div className="flex items-center space-x-3">
                              <div className="flex items-center space-x-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateItemQuantity(item.productId, item.quantity - 1)}
                                >
                                  <Minus className="w-4 h-4" />
                                </Button>
                                <span className="w-8 text-center">{item.quantity}</span>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateItemQuantity(item.productId, item.quantity + 1)}
                                  disabled={item.quantity >= product.stock}
                                >
                                  <Plus className="w-4 h-4" />
                                </Button>
                              </div>
                              
                              <span className="font-bold text-[#81ae45] w-20 text-right">
                                {formatCurrency(item.total)}
                              </span>
                              
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => removeItem(item.productId)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Minus className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {/* Total */}
                    <div className="mt-6 pt-4 border-t">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">Total:</span>
                        <span className="text-2xl font-bold text-[#81ae45]">
                          {formatCurrency(calculateTotal())}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Boutons d'action */}
              <div className="flex items-center justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/admin/orders')}
                  disabled={saving}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={saving || formData.items.length === 0}
                  className="bg-[#81ae45] hover:bg-[#6d9438] text-white"
                >
                  {saving ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4 mr-2" />
                      Création...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Créer la commande
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  )
}







