import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withCorsApp } from '@/lib/middleware-app'
import { getUserWithRole } from '@/lib/auth'
import { hasPermission } from '@/lib/permissions'
import { Permission } from '@/lib/permissions'

// GET /api/admin/order-stats - Statistiques des commandes
export async function GET(request: NextRequest) {
  return withCorsApp(request, async () => {
    try {
      // Vérifier l'authentification
      const token = request.cookies.get('token')?.value
      if (!token) {
        return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
      }

      const user = await getUserWithRole(token)
      if (!user) {
        return NextResponse.json({ error: 'Token invalide' }, { status: 401 })
      }

      // Vérifier les permissions
      if (!hasPermission(user.permissions, Permission.ViewOrders)) {
        return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
      }

      const { searchParams } = new URL(request.url)
      const period = searchParams.get('period') || '30' // 7, 30, 90, 365
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - parseInt(period))

      // Statistiques générales
      const [
        totalOrders,
        pendingOrders,
        confirmedOrders,
        deliveredOrders,
        cancelledOrders,
        totalRevenue,
        periodRevenue,
        ordersByStatus,
        ordersByDay,
        topProducts
      ] = await Promise.all([
        // Total des commandes
        prisma.order.count(),
        
        // Commandes en attente
        prisma.order.count({ where: { status: 'PENDING' } }),
        
        // Commandes confirmées
        prisma.order.count({ where: { status: 'CONFIRMED' } }),
        
        // Commandes livrées
        prisma.order.count({ where: { status: 'DELIVERED' } }),
        
        // Commandes annulées
        prisma.order.count({ where: { status: 'CANCELLED' } }),
        
        // Chiffre d'affaires total
        prisma.order.aggregate({
          where: { status: { not: 'CANCELLED' } },
          _sum: { total: true }
        }),
        
        // Chiffre d'affaires de la période
        prisma.order.aggregate({
          where: {
            status: { not: 'CANCELLED' },
            createdAt: { gte: startDate }
          },
          _sum: { total: true }
        }),
        
        // Commandes par statut
        prisma.order.groupBy({
          by: ['status'],
          _count: { status: true },
          _sum: { total: true }
        }),
        
        // Commandes par jour (derniers 30 jours)
        prisma.$queryRaw`
          SELECT 
            DATE(createdAt) as date,
            COUNT(*) as count,
            SUM(total) as revenue
          FROM orders 
          WHERE createdAt >= date('now', '-30 days')
          GROUP BY DATE(createdAt)
          ORDER BY date DESC
        `,
        
        // Produits les plus vendus
        prisma.orderItem.groupBy({
          by: ['productId'],
          _sum: { quantity: true },
          _count: { productId: true },
          orderBy: { _sum: { quantity: 'desc' } },
          take: 10
        })
      ])

      // Enrichir les produits les plus vendus avec les détails
      const topProductsWithDetails = await Promise.all(
        topProducts.map(async (item) => {
          const product = await prisma.product.findUnique({
            where: { id: item.productId },
            select: { id: true, name: true, thumbnail: true, price: true }
          })
          return {
            ...item,
            product
          }
        })
      )

      return NextResponse.json({
        overview: {
          totalOrders,
          pendingOrders,
          confirmedOrders,
          deliveredOrders,
          cancelledOrders,
          totalRevenue: totalRevenue._sum.total || 0,
          periodRevenue: periodRevenue._sum.total || 0
        },
        ordersByStatus,
        ordersByDay,
        topProducts: topProductsWithDetails
      })
    } catch (error) {
      console.error('Error fetching order stats:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des statistiques' },
        { status: 500 }
      )
    }
  })
}










