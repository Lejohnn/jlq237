'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Package,
  ArrowLeft
} from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ConfirmModal } from '@/components/ui/Modal'
import { toast } from 'sonner'
import { formatPrice } from '@/lib/utils'

interface Category {
  id: string
  name: string
  slug: string
  description?: string
  image?: string
  isActive: boolean
  sortOrder: number
  createdAt: Date
  updatedAt: Date
  _count?: {
    products: number
  }
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    filterCategories()
  }, [categories, searchTerm])

  const loadCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data.categories || [])
      } else {
        toast.error('Erreur lors du chargement des catégories')
      }
    } catch (error) {
      console.error('Error loading categories:', error)
      toast.error('Erreur lors du chargement des catégories')
    } finally {
      setIsLoading(false)
    }
  }

  const filterCategories = () => {
    if (!searchTerm.trim()) {
      setFilteredCategories(categories)
      return
    }

    const filtered = categories.filter(category =>
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredCategories(filtered)
  }

  const handleDeleteCategory = async (categoryId: string) => {
    setIsDeleting(categoryId)
    try {
      const response = await fetch(`/api/categories/${categoryId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('Catégorie supprimée avec succès !')
        loadCategories() // Recharger la liste
      } else {
        const error = await response.json()
        toast.error(error.message || 'Erreur lors de la suppression de la catégorie')
      }
    } catch (error) {
      console.error('Error deleting category:', error)
      toast.error('Erreur lors de la suppression de la catégorie')
    } finally {
      setIsDeleting(null)
    }
  }

  const handleViewCategory = (category: Category) => {
    router.push(`/admin/categories/${category.id}`)
  }

  const handleEditCategory = (category: Category) => {
    router.push(`/admin/categories/${category.id}/edit`)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#81ae45] mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des catégories...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={() => router.push('/admin/dashboard')}
              className="flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour au dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestion des catégories</h1>
              <p className="text-gray-600 mt-1">
                Gérez les catégories de produits de votre boutique
              </p>
            </div>
          </div>
          <Button
            onClick={() => router.push('/admin/categories/new')}
            className="bg-[#81ae45] hover:bg-[#6d9438] text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle catégorie
          </Button>
        </div>

        {/* Search and Stats */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Rechercher une catégorie..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>Total: {categories.length} catégorie(s)</span>
            <span>Actives: {categories.filter(c => c.isActive).length}</span>
          </div>
        </div>

        {/* Categories Grid */}
        {filteredCategories.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'Aucune catégorie trouvée' : 'Aucune catégorie'}
              </h3>
              <p className="text-gray-500 mb-6">
                {searchTerm 
                  ? 'Essayez de modifier votre recherche'
                  : 'Commencez par créer votre première catégorie'
                }
              </p>
              {!searchTerm && (
                <Button
                  onClick={() => router.push('/admin/categories/new')}
                  className="bg-[#81ae45] hover:bg-[#6d9438] text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Créer une catégorie
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCategories.map((category) => (
              <Card key={category.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
                        {category.name}
                      </CardTitle>
                      <div className="flex items-center space-x-2">
                        <Badge variant={category.isActive ? 'success' : 'destructive'}>
                          {category.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        {category._count?.products && (
                          <Badge variant="secondary">
                            {category._count.products} produit(s)
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  {category.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {category.description}
                    </p>
                  )}
                  
                  <div className="text-xs text-gray-500 mb-4">
                    <p>Créé le: {new Date(category.createdAt).toLocaleDateString()}</p>
                    <p>Ordre: {category.sortOrder}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewCategory(category)}
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Voir
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditCategory(category)}
                      className="flex-1"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Éditer
                    </Button>
                    <ConfirmModal
                      title="Confirmer la suppression"
                      description={`Êtes-vous sûr de vouloir supprimer la catégorie "${category.name}" ? Cette action est irréversible.`}
                      onConfirm={() => handleDeleteCategory(category.id)}
                    >
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={isDeleting === category.id}
                        className="flex-1"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        {isDeleting === category.id ? '...' : 'Suppr.'}
                      </Button>
                    </ConfirmModal>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
