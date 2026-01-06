import { NextRequest, NextResponse } from 'next/server'
import { loginUser } from '@/lib/auth'
import { withRateLimitApp, withCorsApp } from '@/lib/middleware-app'

export async function POST(request: NextRequest) {
  return withRateLimitApp(withCorsApp(async (req: NextRequest) => {
    try {
      const { email, password } = await req.json()

      if (!email || !password) {
        return NextResponse.json(
          { error: 'Email et mot de passe requis' },
          { status: 400 }
        )
      }

      const result = await loginUser(email, password)
      
      if (!result) {
        return NextResponse.json(
          { error: 'Identifiants invalides' },
          { status: 401 }
        )
      }

      // Set HTTP-only cookie for security
      const response = NextResponse.json({
        user: result.user,
        message: 'Connexion réussie'
      })

      response.cookies.set('token', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 // 7 days
      })

      return response
    } catch (error) {
      console.error('Login error:', error)
      return NextResponse.json(
        { error: 'Erreur interne du serveur' },
        { status: 500 }
      )
    }
  }))(request)
}
