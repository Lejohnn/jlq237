import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withCorsApp } from '@/lib/middleware-app'
import { getUserWithRole } from '@/lib/auth'
import { hasPermission } from '@/lib/permissions'
import { Permission } from '@/lib/permissions'

// GET /api/roles/[id] - Récupérer un rôle spécifique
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
      if (!hasPermission(user.permissions, Permission.ROLES_READ)) {
        return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
      }

      const role = await prisma.role.findUnique({
        where: { id: params.id },
        include: {
          _count: {
            select: {
              users: true
            }
          }
        }
      })

      if (!role) {
        return NextResponse.json(
          { error: 'Rôle non trouvé' },
          { status: 404 }
        )
      }

      return NextResponse.json({
        role: {
          ...role,
          permissions: JSON.parse(role.permissions || '[]')
        }
      })
    } catch (error) {
      console.error('Error fetching role:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération du rôle' },
        { status: 500 }
      )
    }
  })
}

// PUT /api/roles/[id] - Mettre à jour un rôle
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
      if (!hasPermission(user.permissions, Permission.ROLES_UPDATE)) {
        return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
      }

      const body = await request.json()
      const { name, description, permissions, isActive } = body

      // Vérifier que le rôle existe
      const existingRole = await prisma.role.findUnique({
        where: { id: params.id }
      })

      if (!existingRole) {
        return NextResponse.json(
          { error: 'Rôle non trouvé' },
          { status: 404 }
        )
      }

      // Préparer les données de mise à jour
      const updateData: any = {}

      if (name && name !== existingRole.name) {
        // Vérifier que le nouveau nom n'est pas déjà utilisé
        const nameExists = await prisma.role.findUnique({
          where: { name }
        })

        if (nameExists) {
          return NextResponse.json(
            { error: 'Ce nom de rôle est déjà utilisé' },
            { status: 400 }
          )
        }

        updateData.name = name
      }

      if (description !== undefined) updateData.description = description
      if (isActive !== undefined) updateData.isActive = isActive

      if (permissions && Array.isArray(permissions)) {
        updateData.permissions = JSON.stringify(permissions)
      }

      // Mettre à jour le rôle
      const updatedRole = await prisma.role.update({
        where: { id: params.id },
        data: updateData,
        include: {
          _count: {
            select: {
              users: true
            }
          }
        }
      })

      return NextResponse.json({
        role: {
          ...updatedRole,
          permissions: JSON.parse(updatedRole.permissions || '[]')
        }
      })
    } catch (error) {
      console.error('Error updating role:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour du rôle' },
        { status: 500 }
      )
    }
  })
}

// DELETE /api/roles/[id] - Supprimer un rôle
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
      if (!hasPermission(user.permissions, Permission.ROLES_DELETE)) {
        return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
      }

      // Vérifier que le rôle existe
      const existingRole = await prisma.role.findUnique({
        where: { id: params.id },
        include: {
          _count: {
            select: {
              users: true
            }
          }
        }
      })

      if (!existingRole) {
        return NextResponse.json(
          { error: 'Rôle non trouvé' },
          { status: 404 }
        )
      }

      // Vérifier qu'aucun utilisateur n'utilise ce rôle
      if (existingRole._count.users > 0) {
        return NextResponse.json(
          { error: `Ce rôle est utilisé par ${existingRole._count.users} utilisateur(s). Veuillez réassigner ces utilisateurs avant de supprimer le rôle.` },
          { status: 400 }
        )
      }

      // Supprimer le rôle
      await prisma.role.delete({
        where: { id: params.id }
      })

      return NextResponse.json({ message: 'Rôle supprimé avec succès' })
    } catch (error) {
      console.error('Error deleting role:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la suppression du rôle' },
        { status: 500 }
      )
    }
  })
}





