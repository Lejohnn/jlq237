'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Save, Loader2, User, Mail, Phone, Shield, Eye, EyeOff } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { toast } from 'sonner'
import { DeleteUserButton } from '@/components/admin/DeleteUserButton'

interface Role {
  id: string
  name: string
  description: string
  isActive?: boolean
}

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  avatar?: string
  isActive: boolean
  role: Role
}

interface FormData {
  email: string
  password: string
  confirmPassword: string
  firstName: string
  lastName: string
  phone: string
  roleId: string
  isActive: boolean
}

export default function EditUserPage() {
  const params = useParams()
  const userId = params.id as string
  const [user, setUser] = useState<User | null>(null)
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    roleId: '',
    isActive: true
  })
  const [errors, setErrors] = useState<Partial<FormData>>({})
  const router = useRouter()

  useEffect(() => {
    loadUser()
    loadRoles()
  }, [userId])

  const loadUser = async () => {
    try {
      const response = await fetch(`/api/users/${userId}`)
      if (response.ok) {
        const userData = await response.json()
        setUser(userData)
        setFormData({
          email: userData.email,
          password: '',
          confirmPassword: '',
          firstName: userData.firstName,
          lastName: userData.lastName,
          phone: userData.phone || '',
          roleId: userData.roleId,
          isActive: userData.isActive
        })
      } else {
        toast.error('Erreur lors du chargement de l\'utilisateur')
        router.push('/admin/users')
      }
    } catch (error) {
      console.error('Error loading user:', error)
      toast.error('Erreur lors du chargement de l\'utilisateur')
      router.push('/admin/users')
    } finally {
      setLoading(false)
    }
  }

  const loadRoles = async () => {
    try {
      const response = await fetch('/api/roles')
      if (response.ok) {
        const data = await response.json()
        const rolesList = data.roles || []
        console.log('Roles loaded:', rolesList)
        setRoles(rolesList)
        
        if (rolesList.length === 0) {
          toast.warning('Aucun rôle trouvé dans la base de données.')
        }
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Erreur inconnue' }))
        console.error('Error loading roles:', response.status, errorData)
        toast.error(errorData.error || 'Erreur lors du chargement des rôles')
      }
    } catch (error) {
      console.error('Error loading roles:', error)
      toast.error('Erreur lors du chargement des rôles')
    }
  }

  const handleInputChange = (field: keyof FormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {}

    if (!formData.email) {
      newErrors.email = 'Email requis'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide'
    }

    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères'
    }

    if (formData.password && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas'
    }

    if (!formData.firstName) {
      newErrors.firstName = 'Prénom requis'
    }

    if (!formData.lastName) {
      newErrors.lastName = 'Nom requis'
    }

    if (!formData.roleId) {
      newErrors.roleId = 'Rôle requis'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs dans le formulaire')
      return
    }

    setSaving(true)

    try {
      const updateData: any = {
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone || undefined,
        roleId: formData.roleId,
        isActive: formData.isActive
      }

      // Ne mettre à jour le mot de passe que s'il est fourni
      if (formData.password) {
        updateData.password = formData.password
      }

      const response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })

      if (response.ok) {
        toast.success('Utilisateur mis à jour avec succès !')
        router.push(`/admin/users/${userId}`)
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Erreur lors de la mise à jour')
      }
    } catch (error) {
      console.error('Error updating user:', error)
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
          <p className="text-gray-600">Chargement de l'utilisateur...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Utilisateur non trouvé</p>
          <Button onClick={() => router.push('/admin/users')} className="mt-4">
            Retour aux utilisateurs
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => router.push(`/admin/users/${params.id}`)}
            className="inline-flex items-center text-[#81ae45] hover:text-[#6d9438] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour à l'utilisateur
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Modifier Utilisateur</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulaire principal */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Informations de l'utilisateur</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Informations personnelles */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <User className="w-5 h-5 mr-2" />
                      Informations personnelles
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">Prénom *</Label>
                        <Input
                          id="firstName"
                          value={formData.firstName}
                          onChange={(e) => handleInputChange('firstName', e.target.value)}
                          placeholder="Prénom"
                          className={errors.firstName ? 'border-red-500' : ''}
                          required
                        />
                        {errors.firstName && (
                          <p className="text-sm text-red-600 mt-1">{errors.firstName}</p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="lastName">Nom *</Label>
                        <Input
                          id="lastName"
                          value={formData.lastName}
                          onChange={(e) => handleInputChange('lastName', e.target.value)}
                          placeholder="Nom"
                          className={errors.lastName ? 'border-red-500' : ''}
                          required
                        />
                        {errors.lastName && (
                          <p className="text-sm text-red-600 mt-1">{errors.lastName}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="email" className="flex items-center">
                        <Mail className="w-4 h-4 mr-1" />
                        Email *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="email@exemple.com"
                        className={errors.email ? 'border-red-500' : ''}
                        required
                      />
                      {errors.email && (
                        <p className="text-sm text-red-600 mt-1">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="phone" className="flex items-center">
                        <Phone className="w-4 h-4 mr-1" />
                        Téléphone
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="+237 6XX XXX XXX"
                      />
                    </div>
                  </div>

                  {/* Authentification */}
                  <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-lg font-semibold text-gray-900">Changer le mot de passe (optionnel)</h3>
                    <p className="text-sm text-gray-500">
                      Laissez vide pour conserver le mot de passe actuel
                    </p>

                    <div>
                      <Label htmlFor="password">Nouveau mot de passe</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          placeholder="Laisser vide pour ne pas changer"
                          className={errors.password ? 'border-red-500' : ''}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="text-sm text-red-600 mt-1">{errors.password}</p>
                      )}
                    </div>

                    {formData.password && (
                      <div>
                        <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
                        <Input
                          id="confirmPassword"
                          type={showPassword ? 'text' : 'password'}
                          value={formData.confirmPassword}
                          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                          placeholder="Confirmer le nouveau mot de passe"
                          className={errors.confirmPassword ? 'border-red-500' : ''}
                        />
                        {errors.confirmPassword && (
                          <p className="text-sm text-red-600 mt-1">{errors.confirmPassword}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Rôle et statut */}
                  <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <Shield className="w-5 h-5 mr-2" />
                      Rôle et permissions
                    </h3>

                    <div>
                      <Label htmlFor="roleId" className="flex items-center justify-between">
                        <span>Rôle *</span>
                        {formData.roleId && (
                          <a
                            href={`/admin/roles/${formData.roleId}/edit`}
                            target="_blank"
                            className="text-xs text-[#81ae45] hover:underline flex items-center"
                          >
                            <Shield className="w-3 h-3 mr-1" />
                            Gérer les permissions
                          </a>
                        )}
                      </Label>
                      <select
                        id="roleId"
                        value={formData.roleId}
                        onChange={(e) => handleInputChange('roleId', e.target.value)}
                        className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#81ae45] focus:border-transparent ${errors.roleId ? 'border-red-500' : ''}`}
                        required
                        disabled={roles.length === 0}
                      >
                        <option value="">
                          {roles.length === 0 ? 'Aucun rôle disponible' : 'Sélectionner un rôle'}
                        </option>
                        {roles
                          .filter(role => role.isActive !== false)
                          .map((role) => (
                            <option key={role.id} value={role.id}>
                              {role.name} - {role.description}
                            </option>
                          ))}
                      </select>
                      {roles.length === 0 && (
                        <p className="text-sm text-yellow-600 mt-1">
                          ⚠️ Aucun rôle trouvé. Veuillez exécuter le seed de la base de données.
                        </p>
                      )}
                      {errors.roleId && (
                        <p className="text-sm text-red-600 mt-1">{errors.roleId}</p>
                      )}
                      {formData.roleId && roles.length > 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          Cliquez sur "Gérer les permissions" pour modifier les permissions de ce rôle
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="isActive"
                        checked={formData.isActive}
                        onChange={(e) => handleInputChange('isActive', e.target.checked)}
                        className="w-4 h-4 text-[#81ae45] border-gray-300 rounded focus:ring-[#81ae45]"
                      />
                      <Label htmlFor="isActive" className="cursor-pointer">
                        Utilisateur actif
                      </Label>
                    </div>
                  </div>

                  {/* Boutons d'action */}
                  <div className="flex items-center justify-between pt-6 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push(`/admin/users/${params.id}`)}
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
                          Sauvegarder
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Informations actuelles */}
            <Card>
              <CardHeader>
                <CardTitle>Informations actuelles</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">Rôle actuel</p>
                  <Badge className="mt-1">{user.role.name}</Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Statut</p>
                  <Badge variant={user.isActive ? 'success' : 'destructive'} className="mt-1">
                    {user.isActive ? 'Actif' : 'Inactif'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Actions rapides */}
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <Button
                  asChild
                  variant="outline"
                  className="w-full"
                >
                  <a href={`/admin/users/${params.id}`}>
                    Voir l'utilisateur
                  </a>
                </Button>

                <div className="pt-3 border-t">
                  <DeleteUserButton
                    userId={userId}
                    userName={`${formData.firstName} ${formData.lastName}`}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
