'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmModal } from '@/components/ui/Modal'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface DeleteProductButtonProps {
  productId: string
  productName: string
}

export function DeleteProductButton({ productId, productName }: DeleteProductButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('Produit supprimé avec succès !')
        router.push('/admin/products')
        router.refresh()
      } else {
        const error = await response.json()
        toast.error(error.message || 'Échec de la suppression du produit.')
      }
    } catch (error) {
      console.error('Error deleting product:', error)
      toast.error('Erreur lors de la suppression du produit.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <ConfirmModal
      title="Confirmer la suppression"
      description={`Êtes-vous sûr de vouloir supprimer le produit "${productName}" ? Cette action est irréversible.`}
      onConfirm={handleDelete}
    >
      <Button variant="destructive" disabled={isDeleting}>
        <Trash2 className="w-4 h-4 mr-2" /> 
        {isDeleting ? 'Suppression...' : 'Supprimer'}
      </Button>
    </ConfirmModal>
  )
}










