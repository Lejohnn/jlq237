'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmModalWrapper } from '@/components/ui/Modal'
import { toast } from 'sonner'

interface DeleteOrderButtonProps {
  orderId: string
  orderNumber: string
}

export function DeleteOrderButton({ orderId, orderNumber }: DeleteOrderButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Échec de la suppression de la commande.')
      }

      toast.success('Commande supprimée avec succès !')
      router.push('/admin/orders')
      router.refresh() // Revalidate data on the orders list page
    } catch (error: any) {
      toast.error(error.message || 'Échec de la suppression de la commande.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <ConfirmModalWrapper
      title="Confirmer la suppression"
      description={`Êtes-vous sûr de vouloir supprimer la commande "${orderNumber}" ? Cette action est irréversible et supprimera tous les détails de la commande.`}
      onConfirm={handleDelete}
      isLoading={isDeleting}
    >
      <Button variant="destructive" disabled={isDeleting}>
        {isDeleting ? 'Suppression...' : <Trash2 className="w-4 h-4 mr-2" />} Supprimer
      </Button>
    </ConfirmModalWrapper>
  )
}







