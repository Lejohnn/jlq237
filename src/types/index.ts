export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  image?: string
  isActive: boolean
  sortOrder: number
  createdAt: Date
  updatedAt: Date
}

export interface Product {
  id: string
  name: string
  slug: string
  description?: string
  shortDescription?: string
  price: number
  comparePrice?: number
  costPrice?: number
  acquisitionCost?: number
  profit?: number
  netProfit?: number
  godWorkDonation?: number
  stock: number
  lowStockThreshold: number
  trackStock: boolean
  status: string
  isActive: boolean
  isFeatured: boolean
  metaTitle?: string
  metaDescription?: string
  images?: string
  thumbnail?: string
  createdAt: Date
  updatedAt: Date
  categoryId: string
  category?: Category
}

export interface Order {
  id: string
  productId: string
  product: Product
  quantity: number
  customerName: string
  customerPhone?: string
  status: 'pending' | 'confirmed' | 'delivered'
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface OrderFormData {
  productId: string
  quantity: number
  customerName: string
  customerPhone?: string
  notes?: string
}

// Re-export Permission enum from permissions.ts
export { Permission, Role } from '@/lib/permissions'

// Additional permission-related types
export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  permissions: string[]
}

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  permissions: string[]
}
