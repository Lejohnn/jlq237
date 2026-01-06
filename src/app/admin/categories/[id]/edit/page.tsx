'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Switch } from '@/components/ui/Switch'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { toast } from 'sonner'
import { DeleteCategoryButton } from '@/components/admin/DeleteCategoryButton'

interface CategoryFormData {
  name: string
  description: string
  isActive: boolean
  sortOrder: number
  image?: string
}

export default function EditCategoryPage({ params }: { params: { id: string } }) {
  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    description: '',
    isActive: true,
    sortOrder: 0,
    image: ''
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errors, setErrors] = useState<Partial<CategoryFormData>>({})
  const router = useRouter()

  useEffect(() => {
    loadCategory()
  }, [params.id])

  const loadCategory = async () => {
    try {
      const response = await fetch(`/api/categories/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        const category = data.category
        setFormData({
          name: category.name,
          description: category.description || '',
          isActive: category.isActive,
          sortOrder: category.sortOrder,
          image: category.image || ''
        })
      } else {
        toast.error('Erreur lors du chargement de la catégorie')
        router.push('/admin/categories')
      }
    } catch (error) {
      console.error('Error loading category:', error)
      toast.error('Erreur lors du chargement de la catégorie')
      router.push('/admin/categories')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof CategoryFormData, value: string | boolean | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accents
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .trim()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setErrors({})

    try {
      // Validation
      const newErrors: Partial<CategoryFormData> = {}
      
      if (!formData.name.trim()) {
        newErrors.name = 'Le nom de la catégorie est requis'
      }
      
      if (formData.sortOrder < 0) {
        newErrors.sortOrder = 'L\'ordre doit être un nombre positif'
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors)
        setIsSaving(false)
        return
      }

      // Generate slug from name
      const slug = generateSlug(formData.name)

      const response = await fetch(`/api/categories/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          slug
        }),
      })

      if (response.ok) {
        toast.success('Catégorie mise à jour avec succès !')
        router.push(`/admin/categories/${params.id}`)
      } else {
        const errorData = await response.json()
        
        if (errorData.field && errorData.message) {
          setErrors({ [errorData.field]: errorData.message })
        } else {
          toast.error(errorData.message || 'Erreur lors de la mise à jour de la catégorie')
        }
      }
    } catch (error) {
      console.error('Error updating category:', error)
      toast.error('Erreur lors de la mise à jour de la catégorie')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin h-12 w-12 text-[#81ae45] mx-auto mb-4" />
          <p className="text-gray-600">Chargement de la catégorie...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={() => router.push(`/admin/categories/${params.id}`)}
              className="flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour à la catégorie
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Modifier la catégorie</h1>
              <p className="text-gray-600 mt-1">
                Modifiez les informations de cette catégorie
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Informations de la catégorie</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name">Nom de la catégorie *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Ex: Accessoires mobiles"
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <p className="text-sm text-red-600">{errors.name}</p>
                )}
                {formData.name && (
                  <p className="text-xs text-gray-500">
                    Slug généré: {generateSlug(formData.name)}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Décrivez cette catégorie..."
                  rows={4}
                />
              </div>

              {/* Sort Order */}
              <div className="space-y-2">
                <Label htmlFor="sortOrder">Ordre d'affichage</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  min="0"
                  value={formData.sortOrder}
                  onChange={(e) => handleInputChange('sortOrder', parseInt(e.target.value) || 0)}
                  placeholder="0"
                  className={errors.sortOrder ? 'border-red-500' : ''}
                />
                {errors.sortOrder && (
                  <p className="text-sm text-red-600">{errors.sortOrder}</p>
                )}
                <p className="text-xs text-gray-500">
                  Les catégories avec un ordre plus petit apparaîtront en premier
                </p>
              </div>

              {/* Image URL */}
              <div className="space-y-2">
                <Label htmlFor="image">URL de l'image</Label>
                <Input
                  id="image"
                  value={formData.image}
                  onChange={(e) => handleInputChange('image', e.target.value)}
                  placeholder="https://exemple.com/image.jpg"
                />
                <p className="text-xs text-gray-500">
                  URL de l'image représentant cette catégorie (optionnel)
                </p>
              </div>

              {/* Active Status */}
              <div className="flex items-center space-x-3">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => handleInputChange('isActive', checked)}
                />
                <Label htmlFor="isActive">Catégorie active</Label>
              </div>
              <p className="text-xs text-gray-500">
                Les catégories inactives ne seront pas visibles sur le site public
              </p>

              {/* Submit Buttons */}
              <div className="flex items-center justify-between pt-6 border-t">
                <div className="flex items-center space-x-4">
                  <Button
                    type="submit"
                    disabled={isSaving}
                    className="bg-[#81ae45] hover:bg-[#6d9438] text-white"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="animate-spin h-4 w-4 mr-2" />
                        Sauvegarde...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Sauvegarder
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push(`/admin/categories/${params.id}`)}
                    disabled={isSaving}
                  >
                    Annuler
                  </Button>
                </div>
                <DeleteCategoryButton 
                  categoryId={params.id} 
                  categoryName={formData.name} 
                />
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  )
}
