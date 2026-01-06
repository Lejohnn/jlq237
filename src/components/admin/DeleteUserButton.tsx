'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmModalWrapper } from '@/components/ui/Modal'
import { toast } from 'sonner'

interface DeleteUserButtonProps {
  userId: string
  userName: string
}

export function DeleteUserButton({ userId, userName }: DeleteUserButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Échec de la suppression de l\'utilisateur.')
      }

      toast.success('Utilisateur supprimé avec succès !')
      router.refresh() // Revalidate data on the users list page
    } catch (error: any) {
      toast.error(error.message || 'Échec de la suppression de l\'utilisateur.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <ConfirmModalWrapper
      title="Confirmer la suppression"
      description={`Êtes-vous sûr de vouloir supprimer l'utilisateur "${userName}" ? Cette action est irréversible.`}
      onConfirm={handleDelete}
      isLoading={isDeleting}
    >
      <Button variant="destructive" size="sm" disabled={isDeleting}>
        {isDeleting ? 'Suppression...' : <Trash2 className="w-4 h-4" />}
      </Button>
    </ConfirmModalWrapper>
  )
}





