'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardFooter } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { PlaceholderImage } from '@/components/ui/PlaceholderImage'
import { formatPrice } from '@/lib/utils'
import { getWhatsAppUrl } from '@/lib/whatsapp'
import { Product } from '@/types'
import { ShoppingCart, Eye } from 'lucide-react'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const [isOrdering, setIsOrdering] = useState(false)

  const handleWhatsAppOrder = () => {
    setIsOrdering(true)
    const url = getWhatsAppUrl(product.name, 1, 'Client')
    window.open(url, '_blank')
    setTimeout(() => setIsOrdering(false), 2000)
  }

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
      <div className="relative aspect-square overflow-hidden">
        <PlaceholderImage
          src={product.thumbnail}
          alt={product.name}
          className="group-hover:scale-105 transition-transform duration-300"
          fallbackText={product.category?.name || 'Produit'}
        />
        <div className="absolute top-2 right-2">
          <Badge variant={product.stock > 0 ? 'success' : 'destructive'}>
            {product.stock > 0 ? 'En stock' : 'Rupture'}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-4">
        <div className="space-y-2">
          <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-[#81ae45] transition-colors">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-sm text-gray-600 line-clamp-2">
              {product.description}
            </p>
          )}
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-[#81ae45]">
              {formatPrice(product.price)}
            </span>
            <Badge variant="secondary" className="text-xs">
              {product.category?.name || 'Non catégorisé'}
            </Badge>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 space-x-2">
        <Button asChild variant="outline" size="sm" className="flex-1">
          <Link href={`/products/${product.id}`}>
            <Eye className="w-4 h-4 mr-2" />
            Voir
          </Link>
        </Button>
        <Button 
          onClick={handleWhatsAppOrder}
          disabled={product.stock === 0 || isOrdering}
          size="sm" 
          className="flex-1"
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {isOrdering ? 'Ouverture...' : 'Commander'}
        </Button>
      </CardFooter>
    </Card>
  )
}

