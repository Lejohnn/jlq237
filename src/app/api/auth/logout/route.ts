import { NextRequest, NextResponse } from 'next/server'
import { withCorsApp } from '@/lib/middleware-app'

export async function POST(request: NextRequest) {
  return withCorsApp(async (req: NextRequest) => {
    try {
      const response = NextResponse.json({
        message: 'Déconnexion réussie'
      })

      // Clear the auth cookie
      response.cookies.set('token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 0 // Expire immediately
      })

      return response
    } catch (error) {
      console.error('Logout error:', error)
      return NextResponse.json(
        { error: 'Erreur interne du serveur' },
        { status: 500 }
      )
    }
  })(request)
}
