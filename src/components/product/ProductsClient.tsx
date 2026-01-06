'use client'

import { useState, useCallback, useMemo } from 'react'
import { ProductCard } from './ProductCard'
import { ProductFilters } from './ProductFilters'
import { Product, Category } from '@/types'

interface ProductsClientProps {
  products: Product[]
  categories: Category[]
  initialCategory?: string
  initialSearch?: string
}

export function ProductsClient({ 
  products, 
  categories, 
  initialCategory = 'all', 
  initialSearch = '' 
}: ProductsClientProps) {
  const [isNavigating, setIsNavigating] = useState(false)

  // Memoized navigation handlers to prevent unnecessary re-renders
  const handleCategoryChange = useCallback((category: string) => {
    setIsNavigating(true)
    const params = new URLSearchParams()
    if (initialSearch) {
      params.set('search', initialSearch)
    }
    if (category !== 'all') {
      params.set('category', category)
    }
    const queryString = params.toString()
    window.location.href = `/products${queryString ? `?${queryString}` : ''}`
  }, [initialSearch])

  const handleSearchChange = useCallback((query: string) => {
    setIsNavigating(true)
    const params = new URLSearchParams()
    if (initialCategory && initialCategory !== 'all') {
      params.set('category', initialCategory)
    }
    if (query) {
      params.set('search', query)
    }
    const queryString = params.toString()
    window.location.href = `/products${queryString ? `?${queryString}` : ''}`
  }, [initialCategory])

  const handleClearFilters = useCallback(() => {
    setIsNavigating(true)
    window.location.href = '/products'
  }, [])

  // Memoized product grid to prevent unnecessary re-renders
  const productGrid = useMemo(() => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  ), [products])

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar Filters */}
      <div className="lg:w-64 flex-shrink-0">
        <div className="sticky top-8">
          <ProductFilters
            categories={categories}
            selectedCategory={initialCategory}
            searchQuery={initialSearch}
            onCategoryChange={handleCategoryChange}
            onSearchChange={handleSearchChange}
            onClearFilters={handleClearFilters}
          />
        </div>
      </div>

      {/* Products Grid */}
      <div className="flex-1">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {products.length} produit{products.length > 1 ? 's' : ''} trouvé{products.length > 1 ? 's' : ''}
          </p>
          {isNavigating && (
            <div className="flex items-center text-sm text-gray-500">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#81ae45] mr-2"></div>
              Chargement...
            </div>
          )}
        </div>
        
        {products.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-4">
              Aucun produit trouvé
            </div>
            <p className="text-gray-400">
              Essayez de modifier vos critères de recherche
            </p>
          </div>
        ) : (
          productGrid
        )}
      </div>
    </div>
  )
}

