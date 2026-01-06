'use client'

import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/utils'
import { Product } from '@/types'
import { ShoppingCart } from 'lucide-react'

interface OrderButtonProps {
  product: Product
}

export function OrderButton({ product }: OrderButtonProps) {
  const handleOrder = () => {
    const message = `Bonjour, je souhaite commander :
• ${product.name}
• Quantité : 1
• Prix unitaire : ${formatPrice(product.price)}
• Total : ${formatPrice(product.price)}
• Mon nom : [Votre nom]

Merci !`

    const encodedMessage = encodeURIComponent(message)
    const url = `https://wa.me/237658010572?text=${encodedMessage}`
    window.open(url, '_blank')
  }

  return (
    <Button 
      size="lg" 
      className="w-full"
      disabled={product.stock === 0}
      onClick={handleOrder}
    >
      <ShoppingCart className="w-5 h-5 mr-2" />
      {product.stock > 0 ? 'Commander via WhatsApp' : 'Produit en rupture'}
    </Button>
  )
}
