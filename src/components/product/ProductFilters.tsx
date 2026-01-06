'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Search, Filter, X } from 'lucide-react'
import { Category } from '@/types'

interface ProductFiltersProps {
  categories: Category[]
  selectedCategory: string
  searchQuery: string
  onCategoryChange: (category: string) => void
  onSearchChange: (query: string) => void
  onClearFilters: () => void
}

export function ProductFilters({
  categories,
  selectedCategory,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onClearFilters
}: ProductFiltersProps) {
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery)
  const [isSearching, setIsSearching] = useState(false)

  const hasActiveFilters = selectedCategory !== 'all' || searchQuery

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (localSearchQuery !== searchQuery) {
        setIsSearching(true)
        onSearchChange(localSearchQuery)
        setTimeout(() => setIsSearching(false), 300) // Reset loading state
      }
    }, 500) // 500ms debounce

    return () => clearTimeout(timeoutId)
  }, [localSearchQuery, searchQuery, onSearchChange])

  // Update local search when prop changes
  useEffect(() => {
    setLocalSearchQuery(searchQuery)
  }, [searchQuery])

  const handleSearchInput = useCallback((value: string) => {
    setLocalSearchQuery(value)
  }, [])

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
          isSearching ? 'text-[#81ae45] animate-pulse' : 'text-gray-400'
        }`} />
        <Input
          placeholder="Rechercher un produit..."
          value={localSearchQuery}
          onChange={(e) => handleSearchInput(e.target.value)}
          className="pl-10"
          disabled={isSearching}
        />
        {isSearching && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#81ae45]"></div>
          </div>
        )}
      </div>

      {/* Mobile Filter Toggle */}
      <div className="md:hidden">
        <Button
          variant="outline"
          onClick={() => setShowMobileFilters(!showMobileFilters)}
          className="w-full"
        >
          <Filter className="w-4 h-4 mr-2" />
          Filtres
          {hasActiveFilters && (
            <Badge variant="default" className="ml-2">
              {selectedCategory !== 'all' ? 1 : 0}
            </Badge>
          )}
        </Button>
      </div>

      {/* Filters */}
      <div className={`space-y-4 ${showMobileFilters ? 'block' : 'hidden md:block'}`}>
        {/* Category Filter */}
        <div>
          <h3 className="font-semibold text-sm text-gray-700 mb-2">Catégories</h3>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategory === 'all' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => onCategoryChange('all')}
            >
              Tous
            </Button>
            {categories.map((category) => (
              <Button
                key={category.slug}
                variant={selectedCategory === category.slug ? 'primary' : 'outline'}
                size="sm"
                onClick={() => onCategoryChange(category.slug)}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-4 h-4 mr-2" />
            Effacer les filtres
          </Button>
        )}
      </div>
    </div>
  )
}

