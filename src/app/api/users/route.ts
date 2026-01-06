import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withCorsApp } from '@/lib/middleware-app'
import { getUserWithRole } from '@/lib/auth'
import { hasPermission } from '@/lib/permissions'
import { Permission } from '@/lib/permissions'
import bcrypt from 'bcryptjs'

// GET /api/users - Lister les utilisateurs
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
      if (!hasPermission(user.permissions, Permission.USERS_READ)) {
        return NextResponse.json({ error: 'Permission refusée' }, { status: 403 })
      }

      const { searchParams } = new URL(request.url)
      const page = parseInt(searchParams.get('page') || '1')
      const limit = parseInt(searchParams.get('limit') || '10')
      const search = searchParams.get('search')
      const roleId = searchParams.get('roleId')
      const isActive = searchParams.get('isActive')

      const skip = (page - 1) * limit

      // Construire les filtres
      const where: any = {}

      if (search) {
        where.OR = [
          { firstName: { contains: search } },
          { lastName: { contains: search } },
          { email: { contains: search } }
        ]
      }

      if (roleId) {
        where.roleId = roleId
      }

      if (isActive !== null && isActive !== undefined) {
        where.isActive = isActive === 'true'
      }

      // Récupérer les utilisateurs avec leurs rôles
      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          include: {
            role: {
              select: {
                id: true,
                name: true,
                description: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          },
          skip,
          take: limit,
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
            // Ne pas inclure le mot de passe
          }
        }),
        prisma.user.count({ where })
      ])

      return NextResponse.json({
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      })
    } catch (error) {
      console.error('Error fetching users:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des utilisateurs' },
        { status: 500 }
      )
    }
  })
}

// POST /api/users - Créer un nouvel utilisateur
export async function POST(request: NextRequest) {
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
      if (!hasPermission(user.permissions, Permission.USERS_CREATE)) {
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
        isActive = true
      } = body

      // Validation des données
      if (!email || !password || !firstName || !lastName || !roleId) {
        return NextResponse.json(
          { error: 'Email, mot de passe, nom, prénom et rôle sont requis' },
          { status: 400 }
        )
      }

      // Vérifier que l'email n'existe pas déjà
      const existingUser = await prisma.user.findUnique({
        where: { email }
      })

      if (existingUser) {
        return NextResponse.json(
          { error: 'Cet email est déjà utilisé' },
          { status: 400 }
        )
      }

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

      // Hasher le mot de passe
      const hashedPassword = await bcrypt.hash(password, 10)

      // Créer l'utilisateur
      const newUser = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          phone,
          roleId,
          isActive
        },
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

      return NextResponse.json(newUser, { status: 201 })
    } catch (error) {
      console.error('Error creating user:', error)
      return NextResponse.json(
        { error: 'Erreur lors de la création de l\'utilisateur' },
        { status: 500 }
      )
    }
  })
}





