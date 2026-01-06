'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmModalWrapper } from '@/components/ui/Modal'
import { toast } from 'sonner'

interface DeleteCategoryButtonProps {
  categoryId: string
  categoryName: string
}

export function DeleteCategoryButton({ categoryId, categoryName }: DeleteCategoryButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/categories/${categoryId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Échec de la suppression de la catégorie.')
      }

      toast.success('Catégorie supprimée avec succès !')
      router.push('/admin/categories')
      router.refresh() // Revalidate data on the categories list page
    } catch (error: any) {
      toast.error(error.message || 'Échec de la suppression de la catégorie.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <ConfirmModalWrapper
      title="Confirmer la suppression"
      description={`Êtes-vous sûr de vouloir supprimer la catégorie "${categoryName}" ? Cette action est irréversible et affectera tous les produits de cette catégorie.`}
      onConfirm={handleDelete}
      isLoading={isDeleting}
    >
      <Button variant="destructive" disabled={isDeleting}>
        {isDeleting ? 'Suppression...' : <Trash2 className="w-4 h-4 mr-2" />} Supprimer
      </Button>
    </ConfirmModalWrapper>
  )
}
