'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import { getWhatsAppUrl } from '@/lib/whatsapp'
import { Product } from '@/types'
import { ShoppingCart, X } from 'lucide-react'

interface WhatsAppOrderModalProps {
  product: Product
  isOpen: boolean
  onClose: () => void
}

export function WhatsAppOrderModal({ product, isOpen, onClose }: WhatsAppOrderModalProps) {
  const [quantity, setQuantity] = useState(1)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [isOrdering, setIsOrdering] = useState(false)

  if (!isOpen) return null

  const handleOrder = () => {
    if (!customerName.trim()) {
      alert('Veuillez entrer votre nom')
      return
    }

    setIsOrdering(true)
    
    const message = `Bonjour, je souhaite commander :
• ${product.name}
• Quantité : ${quantity}
• Prix unitaire : ${formatPrice(product.price)}
• Total : ${formatPrice(product.price * quantity)}
• Mon nom : ${customerName}
${customerPhone ? `• Mon téléphone : ${customerPhone}` : ''}
${notes ? `• Notes : ${notes}` : ''}

Merci !`

    const encodedMessage = encodeURIComponent(message)
    const url = `https://wa.me/658010572?text=${encodedMessage}`
    
    window.open(url, '_blank')
    
    setTimeout(() => {
      setIsOrdering(false)
      onClose()
    }, 2000)
  }

  const totalPrice = product.price * quantity

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Commander via WhatsApp</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Product Info */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl font-bold text-[#81ae45]">
                {formatPrice(product.price)}
              </span>
              <Badge variant={product.stock > 0 ? 'success' : 'destructive'}>
                {product.stock > 0 ? 'En stock' : 'Rupture'}
              </Badge>
            </div>
            {product.description && (
              <p className="text-sm text-gray-600">{product.description}</p>
            )}
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantité
            </label>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                -
              </Button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={quantity >= product.stock}
              >
                +
              </Button>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Stock disponible : {product.stock}
            </p>
          </div>

          {/* Customer Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Votre nom *
              </label>
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Entrez votre nom complet"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Votre téléphone
              </label>
              <Input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+225 XX XX XX XX"
                type="tel"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (optionnel)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Informations supplémentaires..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#81ae45] focus:border-transparent"
                rows={3}
              />
            </div>
          </div>

          {/* Total */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center text-lg font-semibold">
              <span>Total :</span>
              <span className="text-[#81ae45]">{formatPrice(totalPrice)}</span>
            </div>
          </div>

          {/* Order Button */}
          <Button
            onClick={handleOrder}
            disabled={product.stock === 0 || isOrdering || !customerName.trim()}
            className="w-full"
            size="lg"
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            {isOrdering ? 'Ouverture de WhatsApp...' : 'Commander via WhatsApp'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

