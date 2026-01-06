'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { CheckCircle, Clock, Package, Truck, XCircle, CreditCard } from 'lucide-react'
import { toast } from 'sonner'

interface OrderStatusUpdaterProps {
  orderId: string
  currentStatus: string
  currentPaymentStatus: string
  onStatusUpdate: (newStatus: string, newPaymentStatus?: string) => void
}

export function OrderStatusUpdater({ 
  orderId, 
  currentStatus, 
  currentPaymentStatus, 
  onStatusUpdate 
}: OrderStatusUpdaterProps) {
  const [updating, setUpdating] = useState(false)

  const statusActions = [
    {
      status: 'CONFIRMED',
      label: 'Confirmer',
      icon: CheckCircle,
      color: 'bg-blue-500 hover:bg-blue-600',
      description: 'Marquer comme confirmée'
    },
    {
      status: 'PROCESSING',
      label: 'En cours',
      icon: Package,
      color: 'bg-yellow-500 hover:bg-yellow-600',
      description: 'Marquer comme en cours de traitement'
    },
    {
      status: 'SHIPPED',
      label: 'Expédier',
      icon: Truck,
      color: 'bg-purple-500 hover:bg-purple-600',
      description: 'Marquer comme expédiée'
    },
    {
      status: 'DELIVERED',
      label: 'Livrer',
      icon: CheckCircle,
      color: 'bg-green-500 hover:bg-green-600',
      description: 'Marquer comme livrée'
    },
    {
      status: 'CANCELLED',
      label: 'Annuler',
      icon: XCircle,
      color: 'bg-red-500 hover:bg-red-600',
      description: 'Annuler la commande'
    }
  ]

  const paymentActions = [
    {
      status: 'PAID',
      label: 'Marquer payé',
      icon: CreditCard,
      color: 'bg-green-500 hover:bg-green-600',
      description: 'Marquer le paiement comme effectué'
    },
    {
      status: 'FAILED',
      label: 'Échec paiement',
      icon: XCircle,
      color: 'bg-red-500 hover:bg-red-600',
      description: 'Marquer le paiement comme échoué'
    }
  ]

  const updateStatus = async (newStatus: string, newPaymentStatus?: string) => {
    setUpdating(true)
    
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
          ...(newPaymentStatus && { paymentStatus: newPaymentStatus })
        }),
      })

      if (response.ok) {
        onStatusUpdate(newStatus, newPaymentStatus)
        toast.success('Statut mis à jour avec succès !')
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Erreur lors de la mise à jour')
      }
    } catch (error) {
      console.error('Error updating status:', error)
      toast.error('Erreur lors de la mise à jour')
    } finally {
      setUpdating(false)
    }
  }

  const getCurrentStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { variant: 'warning' as const, label: 'En attente', icon: Clock },
      CONFIRMED: { variant: 'info' as const, label: 'Confirmée', icon: CheckCircle },
      PROCESSING: { variant: 'info' as const, label: 'En cours', icon: Package },
      SHIPPED: { variant: 'info' as const, label: 'Expédiée', icon: Truck },
      DELIVERED: { variant: 'success' as const, label: 'Livrée', icon: CheckCircle },
      CANCELLED: { variant: 'destructive' as const, label: 'Annulée', icon: XCircle }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING
    const Icon = config.icon

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    )
  }

  const getCurrentPaymentStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { variant: 'warning' as const, label: 'En attente' },
      PAID: { variant: 'success' as const, label: 'Payé' },
      FAILED: { variant: 'destructive' as const, label: 'Échoué' },
      REFUNDED: { variant: 'info' as const, label: 'Remboursé' }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING

    return (
      <Badge variant={config.variant}>
        {config.label}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      {/* Statuts actuels */}
      <div className="flex items-center space-x-4">
        <div>
          <p className="text-sm font-medium text-gray-700 mb-1">Statut de la commande</p>
          {getCurrentStatusBadge(currentStatus)}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700 mb-1">Statut du paiement</p>
          {getCurrentPaymentStatusBadge(currentPaymentStatus)}
        </div>
      </div>

      {/* Actions rapides pour le statut */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Actions rapides - Statut</h4>
        <div className="flex flex-wrap gap-2">
          {statusActions.map((action) => {
            const Icon = action.icon
            const isCurrentStatus = currentStatus === action.status
            const isDisabled = updating || isCurrentStatus

            return (
              <Button
                key={action.status}
                size="sm"
                onClick={() => updateStatus(action.status)}
                disabled={isDisabled}
                className={`${action.color} text-white`}
                title={action.description}
              >
                <Icon className="w-4 h-4 mr-1" />
                {action.label}
              </Button>
            )
          })}
        </div>
      </div>

      {/* Actions rapides pour le paiement */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Actions rapides - Paiement</h4>
        <div className="flex flex-wrap gap-2">
          {paymentActions.map((action) => {
            const Icon = action.icon
            const isCurrentStatus = currentPaymentStatus === action.status
            const isDisabled = updating || isCurrentStatus

            return (
              <Button
                key={action.status}
                size="sm"
                onClick={() => updateStatus(currentStatus, action.status)}
                disabled={isDisabled}
                className={`${action.color} text-white`}
                title={action.description}
              >
                <Icon className="w-4 h-4 mr-1" />
                {action.label}
              </Button>
            )
          })}
        </div>
      </div>

      {updating && (
        <div className="flex items-center text-sm text-gray-600">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#81ae45] mr-2"></div>
          Mise à jour en cours...
        </div>
      )}
    </div>
  )
}







