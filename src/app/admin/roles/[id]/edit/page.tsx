'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Label } from '@/components/ui/Label'
import { ArrowLeft, Save, Loader2, Shield, Check } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { toast } from 'sonner'
import { Permission } from '@/lib/permissions'

interface Role {
  id: string
  name: string
  description: string
  permissions: string[]
  isActive: boolean
}

interface EditRolePageProps {
  params: {
    id: string
  }
}

// Toutes les permissions disponibles, organisées par catégorie
const PERMISSION_GROUPS = {
  'Gestion des utilisateurs': [
    Permission.USERS_CREATE,
    Permission.USERS_READ,
    Permission.USERS_UPDATE,
    Permission.USERS_DELETE
  ],
  'Gestion des rôles': [
    Permission.ROLES_CREATE,
    Permission.ROLES_READ,
    Permission.ROLES_UPDATE,
    Permission.ROLES_DELETE
  ],
  'Gestion des produits': [
    Permission.PRODUCTS_CREATE,
    Permission.PRODUCTS_READ,
    Permission.PRODUCTS_UPDATE,
    Permission.PRODUCTS_DELETE
  ],
  'Gestion des catégories': [
    Permission.CATEGORIES_CREATE,
    Permission.CATEGORIES_READ,
    Permission.CATEGORIES_UPDATE,
    Permission.CATEGORIES_DELETE
  ],
  'Gestion des commandes': [
    Permission.ORDERS_CREATE,
    Permission.ORDERS_READ,
    Permission.ORDERS_UPDATE,
    Permission.ORDERS_DELETE
  ],
  'Gestion des clients': [
    Permission.CUSTOMERS_CREATE,
    Permission.CUSTOMERS_READ,
    Permission.CUSTOMERS_UPDATE,
    Permission.CUSTOMERS_DELETE
  ],
  'Gestion du contenu': [
    Permission.ARTICLES_CREATE,
    Permission.ARTICLES_READ,
    Permission.ARTICLES_UPDATE,
    Permission.ARTICLES_DELETE
  ],
  'Gestion du slider': [
    Permission.SLIDER_READ,
    Permission.SLIDER_UPDATE
  ],
  'Statistiques et analytics': [
    Permission.ANALYTICS_READ,
    Permission.ViewFinancials
  ],
  'Paramètres': [
    Permission.SETTINGS_READ,
    Permission.SETTINGS_UPDATE
  ]
}

const PERMISSION_LABELS: Record<string, string> = {
  [Permission.USERS_CREATE]: 'Créer des utilisateurs',
  [Permission.USERS_READ]: 'Voir les utilisateurs',
  [Permission.USERS_UPDATE]: 'Modifier les utilisateurs',
  [Permission.USERS_DELETE]: 'Supprimer des utilisateurs',
  [Permission.ROLES_CREATE]: 'Créer des rôles',
  [Permission.ROLES_READ]: 'Voir les rôles',
  [Permission.ROLES_UPDATE]: 'Modifier les rôles',
  [Permission.ROLES_DELETE]: 'Supprimer des rôles',
  [Permission.PRODUCTS_CREATE]: 'Créer des produits',
  [Permission.PRODUCTS_READ]: 'Voir les produits',
  [Permission.PRODUCTS_UPDATE]: 'Modifier les produits',
  [Permission.PRODUCTS_DELETE]: 'Supprimer des produits',
  [Permission.CATEGORIES_CREATE]: 'Créer des catégories',
  [Permission.CATEGORIES_READ]: 'Voir les catégories',
  [Permission.CATEGORIES_UPDATE]: 'Modifier les catégories',
  [Permission.CATEGORIES_DELETE]: 'Supprimer des catégories',
  [Permission.ORDERS_CREATE]: 'Créer des commandes',
  [Permission.ORDERS_READ]: 'Voir les commandes',
  [Permission.ORDERS_UPDATE]: 'Modifier les commandes',
  [Permission.ORDERS_DELETE]: 'Supprimer des commandes',
  [Permission.CUSTOMERS_CREATE]: 'Créer des clients',
  [Permission.CUSTOMERS_READ]: 'Voir les clients',
  [Permission.CUSTOMERS_UPDATE]: 'Modifier les clients',
  [Permission.CUSTOMERS_DELETE]: 'Supprimer des clients',
  [Permission.ARTICLES_CREATE]: 'Créer des articles',
  [Permission.ARTICLES_READ]: 'Voir les articles',
  [Permission.ARTICLES_UPDATE]: 'Modifier les articles',
  [Permission.ARTICLES_DELETE]: 'Supprimer des articles',
  [Permission.SLIDER_READ]: 'Voir le slider',
  [Permission.SLIDER_UPDATE]: 'Modifier le slider',
  [Permission.ANALYTICS_READ]: 'Voir les analytics',
  [Permission.ViewFinancials]: 'Voir les statistiques financières',
  [Permission.SETTINGS_READ]: 'Voir les paramètres',
  [Permission.SETTINGS_UPDATE]: 'Modifier les paramètres'
}

export default function EditRolePage({ params }: EditRolePageProps) {
  const [role, setRole] = useState<Role | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const router = useRouter()

  useEffect(() => {
    loadRole()
  }, [params.id])

  const loadRole = async () => {
    try {
      const response = await fetch(`/api/roles/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        const roleData = data.role
        setRole(roleData)
        setSelectedPermissions(roleData.permissions || [])
      } else {
        toast.error('Erreur lors du chargement du rôle')
        router.push('/admin/users')
      }
    } catch (error) {
      console.error('Error loading role:', error)
      toast.error('Erreur lors du chargement du rôle')
      router.push('/admin/users')
    } finally {
      setLoading(false)
    }
  }

  const handlePermissionToggle = (permission: string) => {
    setSelectedPermissions(prev => {
      if (prev.includes(permission)) {
        return prev.filter(p => p !== permission)
      } else {
        return [...prev, permission]
      }
    })
  }

  const handleSelectAll = (group: string[]) => {
    const allSelected = group.every(p => selectedPermissions.includes(p))
    if (allSelected) {
      // Désélectionner toutes les permissions du groupe
      setSelectedPermissions(prev => prev.filter(p => !group.includes(p)))
    } else {
      // Sélectionner toutes les permissions du groupe
      setSelectedPermissions(prev => [...new Set([...prev, ...group])])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const response = await fetch(`/api/roles/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          permissions: selectedPermissions
        }),
      })

      if (response.ok) {
        toast.success('Rôle mis à jour avec succès !')
        router.push('/admin/users')
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Erreur lors de la mise à jour')
      }
    } catch (error) {
      console.error('Error updating role:', error)
      toast.error('Erreur lors de la mise à jour')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#81ae45] mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du rôle...</p>
        </div>
      </div>
    )
  }

  if (!role) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Rôle non trouvé</p>
          <Button onClick={() => router.push('/admin/users')} className="mt-4">
            Retour
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => router.push('/admin/users')}
            className="inline-flex items-center text-[#81ae45] hover:text-[#6d9438] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Modifier les Permissions</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              {role.name} - {role.description}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {Object.entries(PERMISSION_GROUPS).map(([groupName, permissions]) => (
                <div key={groupName} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">{groupName}</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleSelectAll(permissions)}
                    >
                      {permissions.every(p => selectedPermissions.includes(p)) ? 'Tout désélectionner' : 'Tout sélectionner'}
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {permissions.map((permission) => {
                      const isSelected = selectedPermissions.includes(permission)
                      const isSpecial = permission === Permission.ViewFinancials
                      
                      return (
                        <label
                          key={permission}
                          className={`flex items-center space-x-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                            isSelected
                              ? 'border-[#81ae45] bg-green-50'
                              : 'border-gray-200 hover:border-gray-300'
                          } ${isSpecial ? 'bg-yellow-50 border-yellow-300' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handlePermissionToggle(permission)}
                            className="w-4 h-4 text-[#81ae45] border-gray-300 rounded focus:ring-[#81ae45]"
                          />
                          <div className="flex-1">
                            <span className="text-sm font-medium text-gray-900">
                              {PERMISSION_LABELS[permission] || permission}
                            </span>
                            {isSpecial && (
                              <p className="text-xs text-yellow-700 mt-1">
                                ⚠️ Permission spéciale pour les statistiques financières
                              </p>
                            )}
                          </div>
                          {isSelected && (
                            <Check className="w-5 h-5 text-[#81ae45]" />
                          )}
                        </label>
                      )
                    })}
                  </div>
                </div>
              ))}

              {/* Boutons d'action */}
              <div className="flex items-center justify-between pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/admin/users')}
                  disabled={saving}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-[#81ae45] hover:bg-[#6d9438] text-white"
                >
                  {saving ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4 mr-2" />
                      Sauvegarde...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Sauvegarder les permissions
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  )
}





