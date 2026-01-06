import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withCorsApp } from '@/lib/middleware-app'
import { verifyToken, getUserWithRole } from '@/lib/auth'
import { hasPermission } from '@/lib/permissions'
import { Permission } from '@/lib/permissions'

// GET /api/roles - Lister les rôles
export async function GET(request: NextRequest) {
  return withCorsApp(request, async () => {
    try {
      // Vérifier l'authentification
      const token = request.cookies.get('token')?.value
      if (!token) {
        return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
      }

      // Vérifier et décoder le token
      let payload
      try {
        payload = verifyToken(token)
        if (!payload) {
          console.error('Token verification failed: invalid token')
          return NextResponse.json({ error: 'Token invalide' }, { status: 401 })
        }
      } catch (tokenError) {
        console.error('Error verifying token:', tokenError)
        return NextResponse.json({ error: 'Erreur lors de la vérification du token' }, { status: 401 })
      }

      // Récupérer l'utilisateur avec son rôle
      let user
      try {
        console.log('Fetching user with ID:', payload.userId)
        user = await getUserWithRole(payload.userId)
        if (!user) {
          console.error('User not found or inactive:', payload.userId)
          return NextResponse.json({ error: 'Utilisateur non trouvé ou inactif' }, { status: 401 })
        }
        console.log('User authenticated:', user.email)
      } catch (authError) {
        console.error('Error authenticating user:', authError)
        return NextResponse.json({ 
          error: 'Erreur d\'authentification',
          details: authError instanceof Error ? authError.message : 'Erreur inconnue'
        }, { status: 500 })
      }

      // Permettre la lecture des rôles à tous les utilisateurs authentifiés
      // (nécessaire pour créer des utilisateurs)
      // La création/modification reste protégée par permissions

      let roles
      try {
        roles = await prisma.role.findMany({
          include: {
            _count: {
              select: {
                users: true
              }
            }
          },
          orderBy: {
            name: 'asc'
          }
        })
      } catch (dbError) {
        console.error('Error fetching roles from database:', dbError)
        return NextResponse.json(
          { error: 'Erreur lors de la récupération des rôles depuis la base de données', details: dbError instanceof Error ? dbError.message : 'Erreur inconnue' },
          { status: 500 }
        )
      }

      // Parser les permissions JSON
      let rolesWithParsedPermissions
      try {
        rolesWithParsedPermissions = roles.map(role => {
          try {
            return {
              ...role,
              permissions: JSON.parse(role.permissions || '[]')
            }
          } catch (parseError) {
            console.error(`Error parsing permissions for role ${role.id}:`, parseError)
            return {
              ...role,
              permissions: []
            }
          }
        })
      } catch (parseError) {
        console.error('Error parsing roles permissions:', parseError)
        return NextResponse.json(
          { error: 'Erreur lors du parsing des permissions', details: parseError instanceof Error ? parseError.message : 'Erreur inconnue' },
          { status: 500 }
        )
      }

      console.log(`✅ ${rolesWithParsedPermissions.length} rôle(s) retourné(s)`)
      
      return NextResponse.json({ roles: rolesWithParsedPermissions })
    } catch (error) {
      console.error('Error fetching roles:', error)
      return NextResponse.json(
        { 
          error: 'Erreur lors de la récupération des rôles',
          details: error instanceof Error ? error.message : 'Erreur inconnue',
          stack: error instanceof Error ? error.stack : undefined
        },
        { status: 500 }
      )
    }
  })
}

// POST /api/roles - Créer un nouveau rôle
export async function POST(request: NextRequest) {
  return withCorsApp(request, async () => {
    try {
      // Vérifier l'authentification
      const token = request.cookies.get('token')?.value
      if (!token) {
        return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
      }

      // Vérifier et décoder le token
      const payload = verifyToken(token)
      if (!payload) {
        return NextResponse.json({ error: 'Token invalide' }, { status: 401 })
      }

      // Récupérer l'utilisateur avec son rôle
      const user = await getUserWithRole(payload.userId)
      if (!user) {
        return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 401 })
      }

      // Vérifier les permissions (seul Super Admin peut créer des rôles)
      if (!hasPermission(user.permissions, Permission.ROLES_CREATE)) {
        return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
      }

      const body = await request.json()
      const { name, description, permissions, isActive = true } = body

      // Validation des données
      if (!name || !description || !permissions || !Array.isArray(permissions)) {
        return NextResponse.json(
          { error: 'Nom, description et permissions sont requis' },
          { status: 400 }
        )
      }

      // Vérifier que le nom du rôle n'existe pas déjà
      const existingRole = await prisma.role.findUnique({
        where: { name }
      })

      if (existingRole) {
        return NextResponse.json(
          { error: 'Ce rôle existe déjà' },
          { status: 400 }
        )
      }

      // Créer le rôle
      const newRole = await prisma.role.create({
        data: {
          name,
          description,
          permissions: JSON.stringify(permissions),
          isActive
        },
        include: {
          _count: {
            select: {
              users: true
            }
          }
        }
      })

      return NextResponse.json({
        ...newRole,
        permissions: JSON.parse(newRole.permissions || '[]')
      }, { status: 201 })
    } catch (error) {
      console.error('Error creating role:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la création du rôle' },
        { status: 500 }
      )
    }
  })
}
