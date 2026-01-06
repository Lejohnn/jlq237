import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withCorsApp } from '@/lib/middleware-app'
import { getUserWithRole } from '@/lib/auth'
import { hasPermission } from '@/lib/permissions'
import { Permission } from '@/lib/permissions'
import bcrypt from 'bcryptjs'

// GET /api/users/[id] - Récupérer un utilisateur spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
      if (!hasPermission(user.permissions, Permission.USERS_READ)) {
        return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
      }

      const foundUser = await prisma.user.findUnique({
        where: { id: params.id },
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

      if (!foundUser) {
        return NextResponse.json(
          { error: 'Utilisateur non trouvé' },
          { status: 404 }
        )
      }

      return NextResponse.json(foundUser)
    } catch (error) {
      console.error('Error fetching user:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération de l\'utilisateur' },
        { status: 500 }
      )
    }
  })
}

// PUT /api/users/[id] - Mettre à jour un utilisateur
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
      if (!hasPermission(user.permissions, Permission.USERS_UPDATE)) {
        return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
      }

      const body = await request.json()
      const {
        email,
        password,
        firstName,
        lastName,
        phone,
        roleId,
        isActive
      } = body

      // Vérifier que l'utilisateur existe
      const existingUser = await prisma.user.findUnique({
        where: { id: params.id }
      })

      if (!existingUser) {
        return NextResponse.json(
          { error: 'Utilisateur non trouvé' },
          { status: 404 }
        )
      }

      // Préparer les données de mise à jour
      const updateData: any = {}

      if (email && email !== existingUser.email) {
        // Vérifier que le nouvel email n'est pas déjà utilisé
        const emailExists = await prisma.user.findUnique({
          where: { email }
        })

        if (emailExists) {
          return NextResponse.json(
            { error: 'Cet email est déjà utilisé' },
            { status: 400 }
          )
        }

        updateData.email = email
      }

      if (password) {
        // Hasher le nouveau mot de passe
        updateData.password = await bcrypt.hash(password, 10)
      }

      if (firstName !== undefined) updateData.firstName = firstName
      if (lastName !== undefined) updateData.lastName = lastName
      if (phone !== undefined) updateData.phone = phone
      if (isActive !== undefined) updateData.isActive = isActive

      if (roleId && roleId !== existingUser.roleId) {
        // Vérifier que le rôle existe
        const role = await prisma.role.findUnique({
          where: { id: roleId }
        })

        if (!role) {
          return NextResponse.json(
            { error: 'Rôle non trouvé' },
            { status: 400 }
          )
        }

        updateData.roleId = roleId
      }

      // Mettre à jour l'utilisateur
      const updatedUser = await prisma.user.update({
        where: { id: params.id },
        data: updateData,
        include: {
          role: {
            select: {
              id: true,
              name: true,
              description: true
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

      return NextResponse.json(updatedUser)
    } catch (error) {
      console.error('Error updating user:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour de l\'utilisateur' },
        { status: 500 }
      )
    }
  })
}

// DELETE /api/users/[id] - Supprimer un utilisateur
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
      if (!hasPermission(user.permissions, Permission.USERS_DELETE)) {
        return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
      }

      // Vérifier que l'utilisateur existe
      const existingUser = await prisma.user.findUnique({
        where: { id: params.id }
      })

      if (!existingUser) {
        return NextResponse.json(
          { error: 'Utilisateur non trouvé' },
          { status: 404 }
        )
      }

      // Empêcher la suppression de soi-même
      if (existingUser.id === user.id) {
        return NextResponse.json(
          { error: 'Vous ne pouvez pas supprimer votre propre compte' },
          { status: 400 }
        )
      }

      // Supprimer l'utilisateur
      await prisma.user.delete({
        where: { id: params.id }
      })

      return NextResponse.json({ message: 'Utilisateur supprimé avec succès' })
    } catch (error) {
      console.error('Error deleting user:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la suppression de l\'utilisateur' },
        { status: 500 }
      )
    }
  })
}





