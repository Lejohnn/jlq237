import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withCorsApp } from '@/lib/middleware-app'

// GET /api/orders - Lister les commandes (avec filtres)
export async function GET(request: NextRequest) {
  return withCorsApp(request, async () => {
    try {
      const { searchParams } = new URL(request.url)
      const page = parseInt(searchParams.get('page') || '1')
      const limit = parseInt(searchParams.get('limit') || '10')
      const status = searchParams.get('status')
      const search = searchParams.get('search')
      const startDate = searchParams.get('startDate')
      const endDate = searchParams.get('endDate')

      const skip = (page - 1) * limit

      // Construire les filtres
      const where: any = {}

      if (status) {
        where.status = status
      }

      if (search) {
        where.OR = [
          { orderNumber: { contains: search } },
          { customerName: { contains: search } },
          { customerPhone: { contains: search } },
          { customerEmail: { contains: search } }
        ]
      }

      if (startDate || endDate) {
        where.createdAt = {}
        if (startDate) {
          where.createdAt.gte = new Date(startDate)
        }
        if (endDate) {
          where.createdAt.lte = new Date(endDate)
        }
      }

      // Récupérer les commandes avec les relations
      const [orders, total] = await Promise.all([
        prisma.order.findMany({
          where,
          include: {
            items: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    thumbnail: true
                  }
                }
              }
            },
            customer: true,
            creator: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          },
          skip,
          take: limit
        }),
        prisma.order.count({ where })
      ])

      return NextResponse.json({
        orders,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      })
    } catch (error) {
      console.error('Error fetching orders:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des commandes' },
        { status: 500 }
      )
    }
  })
}

// POST /api/orders - Créer une nouvelle commande
export async function POST(request: NextRequest) {
  return withCorsApp(request, async () => {
    try {
      const body = await request.json()
      const {
        customerName,
        customerPhone,
        customerEmail,
        items,
        notes,
        paymentMethod = 'CASH',
        shippingAddress
      } = body

      // Validation des données
      if (!customerName || !customerPhone || !items || items.length === 0) {
        return NextResponse.json(
          { error: 'Nom, téléphone et articles sont requis' },
          { status: 400 }
        )
      }

      // Calculer le total
      let subtotal = 0
      const orderItems = []

      for (const item of items) {
        const product = await prisma.product.findUnique({
          where: { id: item.productId }
        })

        if (!product) {
          return NextResponse.json(
            { error: `Produit avec l'ID ${item.productId} non trouvé` },
            { status: 400 }
          )
        }

        const itemTotal = product.price * item.quantity
        subtotal += itemTotal

        orderItems.push({
          productId: item.productId,
          quantity: item.quantity,
          price: product.price,
          total: itemTotal
        })
      }

      const total = subtotal // Pas de taxe ni de frais de port pour le moment

      // Générer un numéro de commande unique
      const orderNumber = `JLQ-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`

      // Créer la commande
      const order = await prisma.order.create({
        data: {
          orderNumber,
          customerName,
          customerPhone,
          customerEmail,
          subtotal,
          total,
          paymentMethod,
          shippingAddress,
          notes,
          status: 'PENDING',
          items: {
            create: orderItems
          }
        },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  thumbnail: true
                }
              }
            }
          }
        }
      })

      return NextResponse.json(order, { status: 201 })
    } catch (error) {
      console.error('Error creating order:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la création de la commande' },
        { status: 500 }
      )
    }
  })
}










