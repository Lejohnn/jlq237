import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withRateLimitApp, withAuthApp } from '@/lib/middleware-app'
import { Permission } from '@/lib/permissions'

// GET /api/admin/financial-stats - Statistiques financières (Super Admin seulement)
export async function GET(request: NextRequest) {
  return withRateLimitApp(withAuthApp(async (req: NextRequest) => {
    try {
      const stats = await prisma.product.aggregate({
        _sum: {
          profit: true,
          netProfit: true,
          godWorkDonation: true,
          price: true,
          costPrice: true
        },
        _count: {
          id: true
        }
      })

      // Calculer les totaux
      const totalProfit = stats._sum.profit || 0
      const totalNetProfit = stats._sum.netProfit || 0
      const totalGodWorkDonation = stats._sum.godWorkDonation || 0
      const totalRevenue = stats._sum.price || 0
      const totalCost = stats._sum.costPrice || 0
      const totalProducts = stats._count.id || 0

      // Calculer les moyennes
      const averageProfit = totalProducts > 0 ? totalProfit / totalProducts : 0
      const averageNetProfit = totalProducts > 0 ? totalNetProfit / totalProducts : 0
      const averageGodWorkDonation = totalProducts > 0 ? totalGodWorkDonation / totalProducts : 0

      return NextResponse.json({
        totalProfit,
        totalNetProfit,
        totalGodWorkDonation,
        totalRevenue,
        totalCost,
        totalProducts,
        averageProfit,
        averageNetProfit,
        averageGodWorkDonation
      })
    } catch (error) {
      console.error('Error fetching financial stats:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des statistiques financières' },
        { status: 500 }
      )
    }
  }, Permission.SUPER_ADMIN))(request)
}










