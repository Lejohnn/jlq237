import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, getUserWithRole } from './auth'
import { hasPermission, Permission } from './permissions'

export interface AuthenticatedRequest {
  user: {
    id: string
    email: string
    role: string
    permissions: string[]
  }
}

export function withAuthApp(
  handler: (req: NextRequest, user: AuthenticatedRequest['user']) => Promise<NextResponse> | NextResponse,
  requiredPermission?: Permission
) {
  return async (req: NextRequest) => {
    try {
      // Get token from Authorization header or cookie
      let token = req.cookies.get('auth-token')?.value
      
      if (!token) {
        const authHeader = req.headers.get('authorization')
        if (authHeader && authHeader.startsWith('Bearer ')) {
          token = authHeader.substring(7)
        }
      }

      if (!token) {
        return NextResponse.json({ error: 'Token d\'authentification manquant' }, { status: 401 })
      }

      const payload = verifyToken(token)
      if (!payload) {
        return NextResponse.json({ error: 'Token invalide' }, { status: 401 })
      }

      // Get user with role information
      const user = await getUserWithRole(payload.userId)
      if (!user) {
        return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 401 })
      }

      // Check permission if required
      if (requiredPermission && !hasPermission(user.role.permissions, requiredPermission)) {
        return NextResponse.json({ error: 'Permissions insuffisantes' }, { status: 403 })
      }

      return handler(req, {
        id: user.id,
        email: user.email,
        role: user.role.name,
        permissions: user.role.permissions
      })
    } catch (error) {
      console.error('Auth middleware error:', error)
      return NextResponse.json({ error: 'Erreur d\'authentification' }, { status: 500 })
    }
  }
}

export function withRoleApp(
  handler: (req: NextRequest, user: AuthenticatedRequest['user']) => Promise<NextResponse> | NextResponse,
  allowedRoles: string[]
) {
  return withAuthApp(async (req, user) => {
    if (!allowedRoles.includes(user.role)) {
      return NextResponse.json({ error: 'Rôle insuffisant' }, { status: 403 })
    }
    
    return handler(req, user)
  })
}

// Rate limiting helper for App Router
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

export function withRateLimitApp(
  handler: (req: NextRequest) => Promise<NextResponse> | NextResponse,
  maxRequests: number = 100,
  windowMs: number = 15 * 60 * 1000 // 15 minutes
) {
  return async (req: NextRequest) => {
    const ip = req.headers.get('x-forwarded-for') || req.ip || 'unknown'
    const key = `${ip}-${req.url}`
    const now = Date.now()
    
    const current = rateLimitMap.get(key)
    
    if (!current || now > current.resetTime) {
      // Reset or create new entry
      rateLimitMap.set(key, {
        count: 1,
        resetTime: now + windowMs
      })
    } else {
      // Increment count
      current.count++
      
      if (current.count > maxRequests) {
        return NextResponse.json({ 
          error: 'Trop de requêtes. Veuillez réessayer plus tard.',
          retryAfter: Math.ceil((current.resetTime - now) / 1000)
        }, { status: 429 })
      }
    }
    
    return handler(req)
  }
}

// CORS helper for App Router
export function withCorsApp(
  handler: (req: NextRequest) => Promise<NextResponse> | NextResponse,
  allowedOrigins: string[] = ['http://localhost:3000']
) {
  return async (req: NextRequest) => {
    const origin = req.headers.get('origin')
    
    const response = await handler(req)
    
    if (origin && allowedOrigins.includes(origin)) {
      response.headers.set('Access-Control-Allow-Origin', origin)
    }
    
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    response.headers.set('Access-Control-Max-Age', '86400')
    
    return response
  }
}










