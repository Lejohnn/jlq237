import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Edit, User, Mail, Phone, Shield, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { prisma } from '@/lib/db'
import { DeleteUserButton } from '@/components/admin/DeleteUserButton'

interface Role {
  id: string
  name: string
  description: string
  permissions?: string
}

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  avatar?: string
  isActive: boolean
  lastLogin?: string
  createdAt: string
  updatedAt: string
  role: Role
}

interface AdminUserPageProps {
  params: Promise<{
    id: string
  }>
}

async function getUser(id: string): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      role: {
        select: {
          id: true,
          name: true,
          description: true,
          permissions: true
        }
      }
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      avatar: true,
      isActive: true,
      lastLogin: true,
      createdAt: true,
      updatedAt: true,
      roleId: true,
      role: true
    }
  })

  return user as User | null
}

export default async function AdminUserPage({ params }: AdminUserPageProps) {
  const { id } = await params
  const user = await getUser(id)

  if (!user) {
    notFound()
  }

  const getRoleBadge = (roleName: string) => {
    const roleColors: Record<string, string> = {
      'SUPER_ADMIN': 'bg-purple-100 text-purple-800',
      'ADMIN': 'bg-blue-100 text-blue-800',
      'PRODUCT_MANAGER': 'bg-green-100 text-green-800',
      'CONTENT_MANAGER': 'bg-yellow-100 text-yellow-800',
      'ORDER_MANAGER': 'bg-orange-100 text-orange-800'
    }

    return (
      <Badge className={roleColors[roleName] || 'bg-gray-100 text-gray-800'}>
        {roleName}
      </Badge>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/admin/users"
            className="inline-flex items-center text-[#81ae45] hover:text-[#6d9438] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour aux utilisateurs
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Détails de l'Utilisateur</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contenu principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informations personnelles */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Informations personnelles
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center space-x-4">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={`${user.firstName} ${user.lastName}`}
                      className="w-20 h-20 rounded-full"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-[#81ae45] flex items-center justify-center text-white text-2xl font-semibold">
                      {user.firstName[0]}{user.lastName[0]}
                    </div>
                  )}
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {user.firstName} {user.lastName}
                    </h2>
                    <p className="text-gray-600">{user.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Prénom</p>
                    <p className="text-gray-900 font-semibold">{user.firstName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Nom</p>
                    <p className="text-gray-900 font-semibold">{user.lastName}</p>
                  </div>
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 text-gray-400 mr-2" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Email</p>
                      <p className="text-gray-900">{user.email}</p>
                    </div>
                  </div>
                  {user.phone && (
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 text-gray-400 mr-2" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Téléphone</p>
                        <p className="text-gray-900">{user.phone}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Informations du compte */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  Informations du compte
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-gray-700">Rôle</p>
                      <Link
                        href={`/admin/roles/${user.role.id}/edit`}
                        className="text-xs text-[#81ae45] hover:underline flex items-center"
                      >
                        <Shield className="w-3 h-3 mr-1" />
                        Gérer les permissions
                      </Link>
                    </div>
                    <div className="mt-1">
                      {getRoleBadge(user.role.name)}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{user.role.description}</p>
                    {user.role.permissions && (
                      <div className="mt-2">
                        <p className="text-xs font-medium text-gray-700 mb-1">Permissions ({JSON.parse(user.role.permissions || '[]').length})</p>
                        <div className="flex flex-wrap gap-1">
                          {JSON.parse(user.role.permissions || '[]').slice(0, 5).map((perm: string) => (
                            <Badge key={perm} variant="outline" className="text-xs">
                              {perm.split(':')[0]}
                            </Badge>
                          ))}
                          {JSON.parse(user.role.permissions || '[]').length > 5 && (
                            <Badge variant="outline" className="text-xs">
                              +{JSON.parse(user.role.permissions || '[]').length - 5}
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Statut</p>
                    <div className="mt-1">
                      <Badge variant={user.isActive ? 'success' : 'destructive'}>
                        {user.isActive ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Actif
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 mr-1" />
                            Inactif
                          </>
                        )}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Créé le</p>
                      <p className="text-gray-900">{formatDate(user.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 text-gray-400 mr-2" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Dernière connexion</p>
                      <p className="text-gray-900">
                        {user.lastLogin ? formatDate(user.lastLogin) : 'Jamais'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Actions rapides */}
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <Button asChild className="w-full">
                  <Link href={`/admin/users/${user.id}/edit`}>
                    <Edit className="w-4 h-4 mr-2" />
                    Modifier l'utilisateur
                  </Link>
                </Button>

                <div className="pt-3 border-t">
                  <DeleteUserButton
                    userId={user.id}
                    userName={`${user.firstName} ${user.lastName}`}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Informations système */}
            <Card>
              <CardHeader>
                <CardTitle>Informations système</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">ID</p>
                  <p className="text-gray-600 font-mono text-xs">{user.id}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Rôle ID</p>
                  <p className="text-gray-600 font-mono text-xs">{user.roleId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Mis à jour le</p>
                  <p className="text-gray-600 text-sm">{formatDate(user.updatedAt)}</p>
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
