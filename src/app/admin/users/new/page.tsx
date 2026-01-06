'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { ArrowLeft, Save, Loader2, User, Mail, Phone, Shield, Eye, EyeOff } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { toast } from 'sonner'

interface Role {
  id: string
  name: string
  description: string
  isActive?: boolean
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

export default function NewUserPage() {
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
    loadRoles()
  }, [])

  const loadRoles = async () => {
    try {
      console.log('🔄 Chargement des rôles...')
      const response = await fetch('/api/roles', {
        credentials: 'include' // Important pour envoyer les cookies
      })
      
      console.log('📡 Réponse API:', response.status, response.statusText)
      
      if (response.ok) {
        const data = await response.json()
        console.log('📦 Données reçues:', data)
        
        const rolesList = data.roles || []
        console.log('📋 Liste des rôles:', rolesList)
        console.log('🔍 Nombre de rôles:', rolesList.length)
        
        // Filtrer les rôles actifs
        const activeRoles = rolesList.filter((role: Role) => role.isActive !== false)
        console.log('✅ Rôles actifs:', activeRoles.length)
        
        setRoles(activeRoles)
        
        if (activeRoles.length === 0) {
          if (rolesList.length === 0) {
            toast.warning('Aucun rôle trouvé dans la base de données. Veuillez exécuter le seed avec: npm run db:seed')
          } else {
            toast.warning(`Aucun rôle actif trouvé. ${rolesList.length} rôle(s) inactif(s) dans la base de données.`)
          }
        } else {
          console.log(`✅ ${activeRoles.length} rôle(s) actif(s) chargé(s)`)
          toast.success(`${activeRoles.length} rôle(s) disponible(s)`)
        }
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Erreur inconnue' }))
        console.error('❌ Erreur API:', response.status, errorData)
        toast.error(errorData.error || `Erreur lors du chargement des rôles (${response.status})`)
      }
    } catch (error) {
      console.error('❌ Erreur lors du chargement des rôles:', error)
      toast.error('Erreur lors du chargement des rôles. Vérifiez votre connexion.')
    } finally {
      setLoading(false)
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

    if (!formData.password) {
      newErrors.password = 'Mot de passe requis'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères'
    }

    if (formData.password !== formData.confirmPassword) {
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
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone || undefined,
          roleId: formData.roleId,
          isActive: formData.isActive
        }),
      })

      if (response.ok) {
        const user = await response.json()
        toast.success('Utilisateur créé avec succès !')
        router.push(`/admin/users/${user.id}`)
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Erreur lors de la création de l\'utilisateur')
      }
    } catch (error) {
      console.error('Error creating user:', error)
      toast.error('Erreur lors de la création de l\'utilisateur')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#81ae45] mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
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
            onClick={() => router.push('/admin/users')}
            className="inline-flex items-center text-[#81ae45] hover:text-[#6d9438] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour aux utilisateurs
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Nouvel Utilisateur</h1>
        </div>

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
                <h3 className="text-lg font-semibold text-gray-900">Authentification</h3>

                <div>
                  <Label htmlFor="password">Mot de passe *</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      placeholder="Minimum 6 caractères"
                      className={errors.password ? 'border-red-500' : ''}
                      required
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

                <div>
                  <Label htmlFor="confirmPassword">Confirmer le mot de passe *</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    placeholder="Confirmer le mot de passe"
                    className={errors.confirmPassword ? 'border-red-500' : ''}
                    required
                  />
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-600 mt-1">{errors.confirmPassword}</p>
                  )}
                </div>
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
                    {loading ? (
                      <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 flex items-center">
                        <Loader2 className="w-4 h-4 animate-spin mr-2 text-[#81ae45]" />
                        <span className="text-gray-600">Chargement des rôles...</span>
                      </div>
                    ) : (
                      <>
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
                          {roles.map((role) => (
                            <option key={role.id} value={role.id}>
                              {role.name} - {role.description}
                            </option>
                          ))}
                        </select>
                        {roles.length === 0 && !loading && (
                          <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                            <p className="text-sm text-yellow-800 font-medium">
                              ⚠️ Aucun rôle trouvé
                            </p>
                            <p className="text-xs text-yellow-700 mt-1">
                              Veuillez exécuter le seed de la base de données :
                            </p>
                            <code className="block mt-2 bg-yellow-100 px-2 py-1 rounded text-xs">
                              npm run db:seed
                            </code>
                            <p className="text-xs text-yellow-700 mt-2">
                              Ou vérifiez la console du navigateur (F12) pour plus de détails.
                            </p>
                          </div>
                        )}
                        {roles.length > 0 && (
                          <p className="text-xs text-gray-500 mt-1">
                            {roles.length} rôle(s) disponible(s)
                          </p>
                        )}
                      </>
                    )}
                    {errors.roleId && (
                      <p className="text-sm text-red-600 mt-1">{errors.roleId}</p>
                    )}
                    {formData.roleId && roles.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        Le rôle peut être modifié après la création de l'utilisateur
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
                      Création...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Créer l'utilisateur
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
