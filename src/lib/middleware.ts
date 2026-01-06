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

export function withAuth(
  handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<void> | void,
  requiredPermission?: Permission
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      // Get token from Authorization header
      const authHeader = req.headers.authorization
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Token d\'authentification manquant' })
      }

      const token = authHeader.substring(7) // Remove 'Bearer ' prefix
      const payload = verifyToken(token)
      
      if (!payload) {
        return res.status(401).json({ error: 'Token invalide' })
      }

      // Get user with role information
      const user = await getUserWithRole(payload.userId)
      if (!user) {
        return res.status(401).json({ error: 'Utilisateur non trouvé' })
      }

      // Check permission if required
      if (requiredPermission && !hasPermission(user.role.permissions, requiredPermission)) {
        return res.status(403).json({ error: 'Permissions insuffisantes' })
      }

      // Add user to request
      const authenticatedReq = req as AuthenticatedRequest
      authenticatedReq.user = {
        id: user.id,
        email: user.email,
        role: user.role.name,
        permissions: user.role.permissions
      }

      return handler(authenticatedReq, res)
    } catch (error) {
      console.error('Auth middleware error:', error)
      return res.status(500).json({ error: 'Erreur d\'authentification' })
    }
  }
}

export function withRole(
  handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<void> | void,
  allowedRoles: string[]
) {
  return withAuth(async (req, res) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Rôle insuffisant' })
    }
    
    return handler(req, res)
  })
}

// Rate limiting helper
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

export function withRateLimit(
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void,
  maxRequests: number = 100,
  windowMs: number = 15 * 60 * 1000 // 15 minutes
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress || 'unknown'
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
        return res.status(429).json({ 
          error: 'Trop de requêtes. Veuillez réessayer plus tard.',
          retryAfter: Math.ceil((current.resetTime - now) / 1000)
        })
      }
    }
    
    return handler(req, res)
  }
}

// CORS helper
export function withCors(
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void,
  allowedOrigins: string[] = ['http://localhost:3000']
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const origin = req.headers.origin
    
    if (origin && allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin)
    }
    
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    res.setHeader('Access-Control-Max-Age', '86400')
    
    if (req.method === 'OPTIONS') {
      return res.status(200).end()
    }
    
    return handler(req, res)
  }
}
