import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withCorsApp } from '@/lib/middleware-app'

// GET /api/orders/[id] - Récupérer une commande spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withCorsApp(request, async () => {
    try {
      const order = await prisma.order.findUnique({
        where: { id: params.id },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  thumbnail: true,
                  price: true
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
        }
      })

      if (!order) {
        return NextResponse.json(
          { error: 'Commande non trouvée' },
          { status: 404 }
        )
      }

      return NextResponse.json(order)
    } catch (error) {
      console.error('Error fetching order:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération de la commande' },
        { status: 500 }
      )
    }
  })
}

// PUT /api/orders/[id] - Mettre à jour une commande
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withCorsApp(request, async () => {
    try {
      const body = await request.json()
      const {
        status,
        paymentStatus,
        paymentMethod,
        shippingAddress,
        trackingNumber,
        notes,
        internalNotes
      } = body

      // Vérifier que la commande existe
      const existingOrder = await prisma.order.findUnique({
        where: { id: params.id }
      })

      if (!existingOrder) {
        return NextResponse.json(
          { error: 'Commande non trouvée' },
          { status: 404 }
        )
      }

      // Préparer les données de mise à jour
      const updateData: any = {}

      if (status) {
        updateData.status = status
        
        // Mettre à jour les timestamps selon le statut
        if (status === 'SHIPPED' && !existingOrder.shippedAt) {
          updateData.shippedAt = new Date()
        }
        if (status === 'DELIVERED' && !existingOrder.deliveredAt) {
          updateData.deliveredAt = new Date()
        }
      }

      if (paymentStatus) {
        updateData.paymentStatus = paymentStatus
        
        if (paymentStatus === 'PAID' && !existingOrder.paidAt) {
          updateData.paidAt = new Date()
        }
      }

      if (paymentMethod) updateData.paymentMethod = paymentMethod
      if (shippingAddress) updateData.shippingAddress = shippingAddress
      if (trackingNumber) updateData.trackingNumber = trackingNumber
      if (notes) updateData.notes = notes
      if (internalNotes) updateData.internalNotes = internalNotes

      // Mettre à jour la commande
      const updatedOrder = await prisma.order.update({
        where: { id: params.id },
        data: updateData,
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  thumbnail: true,
                  price: true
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
        }
      })

      return NextResponse.json(updatedOrder)
    } catch (error) {
      console.error('Error updating order:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour de la commande' },
        { status: 500 }
      )
    }
  })
}

// DELETE /api/orders/[id] - Supprimer une commande
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withCorsApp(request, async () => {
    try {
      // Vérifier que la commande existe
      const existingOrder = await prisma.order.findUnique({
        where: { id: params.id }
      })

      if (!existingOrder) {
        return NextResponse.json(
          { error: 'Commande non trouvée' },
          { status: 404 }
        )
      }

      // Supprimer la commande (les OrderItems seront supprimés automatiquement grâce à onDelete: Cascade)
      await prisma.order.delete({
        where: { id: params.id }
      })

      return NextResponse.json({ message: 'Commande supprimée avec succès' })
    } catch (error) {
      console.error('Error deleting order:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la suppression de la commande' },
        { status: 500 }
      )
    }
  })
}










