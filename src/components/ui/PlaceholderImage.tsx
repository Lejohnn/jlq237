'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'

interface PlaceholderImageProps {
  src?: string
  alt: string
  width?: number
  height?: number
  className?: string
  fallbackText?: string
}

export function PlaceholderImage({ 
  src, 
  alt, 
  width = 300, 
  height = 300, 
  className = '',
  fallbackText
}: PlaceholderImageProps) {
  const [imageError, setImageError] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)

  // Memoize placeholder component to prevent unnecessary re-renders
  const placeholderComponent = useMemo(() => (
    <div 
      className={`bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center ${className}`}
      style={{ width, height }}
    >
      <div className="text-center text-gray-500">
        <div className="text-4xl mb-2">📦</div>
        <div className="text-sm font-medium">{fallbackText || 'Image non disponible'}</div>
      </div>
    </div>
  ), [width, height, className, fallbackText])

  // Si pas d'image ou erreur de chargement, afficher le placeholder
  if (!src || imageError) {
    return placeholderComponent
  }

  return (
    <div className="relative bg-gray-50" style={{ width, height }}>
      <Image
        src={src}
        alt={alt}
        fill
        className={`object-contain transition-opacity duration-300 p-4 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
        onLoad={() => setImageLoaded(true)}
        onError={() => setImageError(true)}
        priority={false} // Don't prioritize these images
        loading="lazy" // Lazy load for better performance
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
      {!imageLoaded && !imageError && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
          <div className="text-gray-400">Chargement...</div>
        </div>
      )}
    </div>
  )
}
