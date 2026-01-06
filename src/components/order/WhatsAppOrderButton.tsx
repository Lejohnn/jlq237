'use client'

import { useState } from 'react'
import { MessageCircle, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'

interface Product {
  id: string
  name: string
  price: number
  thumbnail?: string
}

interface WhatsAppOrderButtonProps {
  product: Product
  className?: string
}

export function WhatsAppOrderButton({ product, className }: WhatsAppOrderButtonProps) {
  const [isCreatingOrder, setIsCreatingOrder] = useState(false)

  const handleWhatsAppOrder = async () => {
    setIsCreatingOrder(true)
    
    try {
      // Créer une commande simple avec le produit
      const orderData = {
        customerName: 'Client WhatsApp',
        customerPhone: '0000000000', // Sera mis à jour par le client
        items: [
          {
            productId: product.id,
            quantity: 1
          }
        ],
        notes: `Commande créée depuis WhatsApp pour le produit: ${product.name}`,
        paymentMethod: 'CASH'
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      })

      if (response.ok) {
        const order = await response.json()
        
        // Générer le message WhatsApp
        const message = `Bonjour ! Je suis intéressé(e) par ce produit :

🛍️ *${product.name}*
💰 Prix: ${new Intl.NumberFormat('fr-FR', {
          style: 'currency',
          currency: 'XOF'
        }).format(product.price)}

📋 Numéro de commande: ${order.orderNumber}

Pouvez-vous me confirmer la disponibilité et les modalités de livraison ?`

        // Ouvrir WhatsApp avec le message
        const whatsappUrl = `https://wa.me/237696123456?text=${encodeURIComponent(message)}`
        window.open(whatsappUrl, '_blank')
        
      } else {
        console.error('Erreur lors de la création de la commande')
      }
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setIsCreatingOrder(false)
    }
  }

  return (
    <Card className={`hover:shadow-lg transition-shadow ${className}`}>
      <CardContent className="p-4">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center">
            <MessageCircle className="w-8 h-8 text-green-500" />
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">
              Commander via WhatsApp
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Cliquez pour créer une commande et contacter directement notre équipe
            </p>
          </div>

          <Button
            onClick={handleWhatsAppOrder}
            disabled={isCreatingOrder}
            className="w-full bg-green-500 hover:bg-green-600 text-white"
          >
            {isCreatingOrder ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Création...
              </>
            ) : (
              <>
                <MessageCircle className="w-4 h-4 mr-2" />
                Commander maintenant
              </>
            )}
          </Button>

          <p className="text-xs text-gray-500">
            Une commande sera créée automatiquement avec le numéro {product.name}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}










