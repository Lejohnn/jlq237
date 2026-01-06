'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { LogoIcon } from '@/components/ui/Logo'
import { 
  ShoppingBag, 
  Package, 
  Users, 
  TrendingUp, 
  Plus,
  Edit,
  Trash2,
  LogOut,
  Settings,
  BarChart3,
  Bell,
  UserCheck,
  ShoppingCart,
  Clock,
  CheckCircle,
  Shield
} from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { hasPermission, Permission } from '@/lib/permissions'
import { formatCFA, canViewFinancialDetails } from '@/lib/pricing'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: {
    id: string
    name: string
    permissions: string[]
  }
}

interface DashboardStats {
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  lowStockCount: number
  pendingOrders: number
  totalCustomers: number
  // Statistiques de commandes
  confirmedOrders?: number
  deliveredOrders?: number
  cancelledOrders?: number
  // Statistiques financières (Super Admin seulement)
  totalProfit?: number
  totalNetProfit?: number
  totalGodWorkDonation?: number
  totalCost?: number
}

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    lowStockCount: 0,
    pendingOrders: 0,
    totalCustomers: 0,
    totalProfit: 0,
    totalNetProfit: 0,
    totalGodWorkDonation: 0,
    totalCost: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
    loadDashboardData()
  }, [])

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me')
      if (!response.ok) {
        router.push('/admin/login')
        return
      }
      
      const data = await response.json()
      setUser(data.user)
    } catch (error) {
      console.error('Auth check failed:', error)
      router.push('/admin/login')
    }
  }

  const loadDashboardData = async () => {
    try {
      // Charger les données de base
      setStats(prev => ({
        ...prev,
        totalProducts: 12,
        totalOrders: 45,
        totalRevenue: 1250000,
        lowStockCount: 3,
        pendingOrders: 8,
        totalCustomers: 32
      }))

      // Charger les statistiques financières si l'utilisateur est Super Admin
      if (user && canViewFinancialDetails(user.role.name)) {
        try {
          const financialResponse = await fetch('/api/admin/financial-stats')
          if (financialResponse.ok) {
            const financialData = await financialResponse.json()
            setStats(prev => ({
              ...prev,
              totalProfit: financialData.totalProfit,
              totalNetProfit: financialData.totalNetProfit,
              totalGodWorkDonation: financialData.totalGodWorkDonation,
              totalCost: financialData.totalCost
            }))
          }
        } catch (error) {
          console.error('Failed to load financial stats:', error)
        }
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      sessionStorage.removeItem('user')
      router.push('/admin/login')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }


  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#81ae45] mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-24">
            <div className="flex items-center space-x-4">
              <LogoIcon size="lg" />
              <div>
                <span className="text-xl font-bold text-gray-900">Dashboard Admin</span>
                <p className="text-sm text-gray-500">JohnnyLaQualité</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {user.firstName} {user.lastName}
                </p>
                <Badge variant="secondary" className="text-xs">
                  {user.role.name.replace('_', ' ')}
                </Badge>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Bonjour, {user.firstName} ! 👋
          </h1>
          <p className="text-gray-600 mt-2">
            Voici un aperçu de votre business aujourd'hui
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-[#81ae45] rounded-lg">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Produits</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-500 rounded-lg">
                  <ShoppingCart className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Commandes</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
                  {stats.pendingOrders > 0 && (
                    <Badge variant="destructive" className="text-xs mt-1">
                      {stats.pendingOrders} en attente
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-500 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Chiffre d'affaires</p>
                  <p className="text-2xl font-bold text-gray-900">{formatPrice(stats.totalRevenue)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-500 rounded-lg">
                  <Bell className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Stock faible</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.lowStockCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistiques détaillées des commandes */}
        {hasPermission(user?.role.permissions || [], Permission.ORDERS_READ) && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Statut des commandes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-yellow-500 rounded-lg">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">En attente</p>
                      <p className="text-2xl font-bold text-yellow-600">{stats.pendingOrders}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-500 rounded-lg">
                      <ShoppingCart className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Confirmées</p>
                      <p className="text-2xl font-bold text-blue-600">{stats.confirmedOrders || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-green-500 rounded-lg">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Livrées</p>
                      <p className="text-2xl font-bold text-green-600">{stats.deliveredOrders || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-red-500 rounded-lg">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Annulées</p>
                      <p className="text-2xl font-bold text-red-600">{stats.cancelledOrders || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Statistiques financières (Super Admin ou utilisateurs avec permission ViewFinancials) */}
        {user && canViewFinancialDetails(user.role.name, user.role.permissions) && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Statistiques financières</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-green-500 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Bénéfice brut total</p>
                      <p className="text-2xl font-bold text-green-600">
                        {formatCFA(stats.totalProfit || 0)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-500 rounded-lg">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Bénéfice net total</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {formatCFA(stats.totalNetProfit || 0)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-purple-500 rounded-lg">
                      <UserCheck className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Œuvre de Dieu (30%)</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {formatCFA(stats.totalGodWorkDonation || 0)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-orange-500 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Coût total</p>
                      <p className="text-2xl font-bold text-orange-600">
                        {formatCFA(stats.totalCost || 0)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Actions rapides</h2>
          <div className="flex flex-wrap gap-4">
            {hasPermission(user.role.permissions, Permission.PRODUCTS_CREATE) && (
              <Button 
                className="bg-[#81ae45] hover:bg-[#6d9438] text-white"
                onClick={() => router.push('/admin/products/new')}
              >
                <Plus className="w-4 h-4 mr-2" />
                Ajouter un produit
              </Button>
            )}
            {hasPermission(user.role.permissions, Permission.PRODUCTS_READ) && (
              <Button 
                variant="outline"
                onClick={() => router.push('/admin/products')}
              >
                <Package className="w-4 h-4 mr-2" />
                Gérer les produits
              </Button>
            )}
            {hasPermission(user.role.permissions, Permission.CATEGORIES_READ) && (
              <Button 
                variant="outline"
                onClick={() => router.push('/admin/categories')}
              >
                <Package className="w-4 h-4 mr-2" />
                Gérer les catégories
              </Button>
            )}
            {hasPermission(user.role.permissions, Permission.ORDERS_READ) && (
              <Button 
                variant="outline"
                onClick={() => router.push('/admin/orders')}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Gérer les commandes
              </Button>
            )}
            {hasPermission(user.role.permissions, Permission.USERS_READ) && (
              <Button 
                variant="outline"
                onClick={() => router.push('/admin/users')}
              >
                <Users className="w-4 h-4 mr-2" />
                Gérer les utilisateurs
              </Button>
            )}
            {hasPermission(user.role.permissions, Permission.ROLES_READ) && (
              <Button 
                variant="outline"
                onClick={() => router.push('/admin/roles')}
              >
                <Shield className="w-4 h-4 mr-2" />
                Gérer les rôles
              </Button>
            )}
            {hasPermission(user.role.permissions, Permission.ARTICLES_CREATE) && (
              <Button variant="outline">
                <Edit className="w-4 h-4 mr-2" />
                Créer un article
              </Button>
            )}
            {hasPermission(user.role.permissions, Permission.ANALYTICS_READ) && (
              <Button variant="outline">
                <BarChart3 className="w-4 h-4 mr-2" />
                Voir les analytics
              </Button>
            )}
            {hasPermission(user.role.permissions, Permission.SETTINGS_READ) && (
              <Button variant="outline">
                <Settings className="w-4 h-4 mr-2" />
                Paramètres
              </Button>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Commandes récentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Aucune commande récente</p>
                <p className="text-sm">Les nouvelles commandes apparaîtront ici</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Alertes importantes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.lowStockCount > 0 && (
                  <div className="flex items-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <Bell className="w-5 h-5 text-yellow-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800">
                        Stock faible détecté
                      </p>
                      <p className="text-xs text-yellow-600">
                        {stats.lowStockCount} produit(s) nécessitent un réapprovisionnement
                      </p>
                    </div>
                  </div>
                )}
                
                {stats.pendingOrders > 0 && (
                  <div className="flex items-center p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <UserCheck className="w-5 h-5 text-blue-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-blue-800">
                        Commandes en attente
                      </p>
                      <p className="text-xs text-blue-600">
                        {stats.pendingOrders} commande(s) nécessitent votre attention
                      </p>
                    </div>
                  </div>
                )}

                {stats.lowStockCount === 0 && stats.pendingOrders === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Aucune alerte</p>
                    <p className="text-sm">Tout va bien !</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}