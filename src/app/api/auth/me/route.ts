import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, getUserWithRole } from '@/lib/auth'
import { withCorsApp } from '@/lib/middleware-app'

export async function GET(request: NextRequest) {
  return withCorsApp(async (req: NextRequest) => {
    try {
      // Get token from cookie or Authorization header
      let token = req.cookies.get('token')?.value
      
      if (!token) {
        const authHeader = req.headers.get('authorization')
        if (authHeader && authHeader.startsWith('Bearer ')) {
          token = authHeader.substring(7)
        }
      }

      if (!token) {
        return NextResponse.json(
          { error: 'Token d\'authentification manquant' },
          { status: 401 }
        )
      }

      const payload = verifyToken(token)
      if (!payload) {
        return NextResponse.json(
          { error: 'Token invalide' },
          { status: 401 }
        )
      }

      const user = await getUserWithRole(payload.userId)
      if (!user) {
        return NextResponse.json(
          { error: 'Utilisateur non trouvé' },
          { status: 401 }
        )
      }

      return NextResponse.json({ user })
    } catch (error) {
      console.error('Get user error:', error)
      return NextResponse.json(
        { error: 'Erreur interne du serveur' },
        { status: 500 }
      )
    }
  })(request)
}
