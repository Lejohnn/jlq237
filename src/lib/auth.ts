import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { prisma } from './db'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

export interface JWTPayload {
  userId: string
  email: string
  role: string
  permissions: string[]
}

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: {
    id: string
    name: string
    permissions: string[]
  }
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

// Verify password
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// Generate JWT token
export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

// Verify JWT token
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch (error) {
    return null
  }
}

// Get user with role and permissions
export async function getUserWithRole(userId: string): Promise<AuthUser | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      role: true
    }
  })

  if (!user || !user.isActive) return null

  // Parser les permissions JSON
  let permissions: string[] = []
  try {
    permissions = typeof user.role.permissions === 'string' 
      ? JSON.parse(user.role.permissions) 
      : (user.role.permissions as string[] || [])
  } catch (error) {
    console.error('Error parsing role permissions:', error)
    permissions = []
  }

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: {
      id: user.role.id,
      name: user.role.name,
      permissions
    }
  }
}

// This function has been moved to src/lib/permissions.ts

// Login user
export async function loginUser(email: string, password: string): Promise<{ user: AuthUser; token: string } | null> {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      role: true
    }
  })

  if (!user || !user.isActive) return null

  const isValidPassword = await verifyPassword(password, user.password)
  if (!isValidPassword) return null

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: new Date() }
  })

  const authUser: AuthUser = {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: {
      id: user.role.id,
      name: user.role.name,
      permissions: user.role.permissions as string[]
    }
  }

  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role.name,
    permissions: user.role.permissions as string[]
  })

  return { user: authUser, token }
}

// Create user (for admin use)
export async function createUser(userData: {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
  roleId: string
}): Promise<AuthUser> {
  const hashedPassword = await hashPassword(userData.password)

  const user = await prisma.user.create({
    data: {
      email: userData.email,
      password: hashedPassword,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phone: userData.phone,
      roleId: userData.roleId
    },
    include: {
      role: true
    }
  })

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: {
      id: user.role.id,
      name: user.role.name,
      permissions: user.role.permissions as string[]
    }
  }
}
