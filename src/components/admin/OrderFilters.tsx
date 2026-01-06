'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Filter, X, Calendar, DollarSign } from 'lucide-react'

interface OrderFiltersProps {
  onFiltersChange: (filters: {
    search: string
    status: string
    paymentStatus: string
    startDate: string
    endDate: string
    minAmount: string
    maxAmount: string
  }) => void
  initialFilters?: {
    search: string
    status: string
    paymentStatus: string
    startDate: string
    endDate: string
    minAmount: string
    maxAmount: string
  }
}

export function OrderFilters({ onFiltersChange, initialFilters }: OrderFiltersProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [filters, setFilters] = useState({
    search: initialFilters?.search || '',
    status: initialFilters?.status || '',
    paymentStatus: initialFilters?.paymentStatus || '',
    startDate: initialFilters?.startDate || '',
    endDate: initialFilters?.endDate || '',
    minAmount: initialFilters?.minAmount || '',
    maxAmount: initialFilters?.maxAmount || ''
  })

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const clearFilters = () => {
    const emptyFilters = {
      search: '',
      status: '',
      paymentStatus: '',
      startDate: '',
      endDate: '',
      minAmount: '',
      maxAmount: ''
    }
    setFilters(emptyFilters)
    onFiltersChange(emptyFilters)
  }

  const hasActiveFilters = Object.values(filters).some(value => value !== '')

  return (
    <div className="space-y-4">
      {/* Bouton pour ouvrir/fermer les filtres */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center"
        >
          <Filter className="w-4 h-4 mr-2" />
          Filtres avancés
          {hasActiveFilters && (
            <span className="ml-2 bg-[#81ae45] text-white text-xs rounded-full px-2 py-1">
              {Object.values(filters).filter(v => v !== '').length}
            </span>
          )}
        </Button>
        
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearFilters}
            className="text-red-600 hover:text-red-700"
          >
            <X className="w-4 h-4 mr-1" />
            Effacer
          </Button>
        )}
      </div>

      {/* Panneau des filtres */}
      {isOpen && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="w-5 h-5 mr-2" />
              Filtres de recherche
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Recherche textuelle */}
              <div className="md:col-span-2 lg:col-span-1">
                <Label htmlFor="search">Recherche</Label>
                <Input
                  id="search"
                  placeholder="Numéro, nom, téléphone..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>

              {/* Statut de la commande */}
              <div>
                <Label htmlFor="status">Statut</Label>
                <select
                  id="status"
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#81ae45] focus:border-transparent"
                >
                  <option value="">Tous les statuts</option>
                  <option value="PENDING">En attente</option>
                  <option value="CONFIRMED">Confirmée</option>
                  <option value="PROCESSING">En cours</option>
                  <option value="SHIPPED">Expédiée</option>
                  <option value="DELIVERED">Livrée</option>
                  <option value="CANCELLED">Annulée</option>
                </select>
              </div>

              {/* Statut du paiement */}
              <div>
                <Label htmlFor="paymentStatus">Paiement</Label>
                <select
                  id="paymentStatus"
                  value={filters.paymentStatus}
                  onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#81ae45] focus:border-transparent"
                >
                  <option value="">Tous les statuts</option>
                  <option value="PENDING">En attente</option>
                  <option value="PAID">Payé</option>
                  <option value="FAILED">Échoué</option>
                  <option value="REFUNDED">Remboursé</option>
                </select>
              </div>

              {/* Date de début */}
              <div>
                <Label htmlFor="startDate" className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  Date de début
                </Label>
                <Input
                  id="startDate"
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                />
              </div>

              {/* Date de fin */}
              <div>
                <Label htmlFor="endDate" className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  Date de fin
                </Label>
                <Input
                  id="endDate"
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                />
              </div>

              {/* Montant minimum */}
              <div>
                <Label htmlFor="minAmount" className="flex items-center">
                  <DollarSign className="w-4 h-4 mr-1" />
                  Montant min
                </Label>
                <Input
                  id="minAmount"
                  type="number"
                  placeholder="0"
                  value={filters.minAmount}
                  onChange={(e) => handleFilterChange('minAmount', e.target.value)}
                />
              </div>

              {/* Montant maximum */}
              <div>
                <Label htmlFor="maxAmount" className="flex items-center">
                  <DollarSign className="w-4 h-4 mr-1" />
                  Montant max
                </Label>
                <Input
                  id="maxAmount"
                  type="number"
                  placeholder="∞"
                  value={filters.maxAmount}
                  onChange={(e) => handleFilterChange('maxAmount', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}







