export enum Permission {
  // User management
  USERS_CREATE = 'users:create',
  USERS_READ = 'users:read',
  USERS_UPDATE = 'users:update',
  USERS_DELETE = 'users:delete',
  
  // Role management
  ROLES_CREATE = 'roles:create',
  ROLES_READ = 'roles:read',
  ROLES_UPDATE = 'roles:update',
  ROLES_DELETE = 'roles:delete',
  
  // Product management
  PRODUCTS_CREATE = 'products:create',
  PRODUCTS_READ = 'products:read',
  PRODUCTS_UPDATE = 'products:update',
  PRODUCTS_DELETE = 'products:delete',
  DeleteProduct = 'products:delete', // Alias for backward compatibility
  ViewFinancials = 'financials:view', // Financial data viewing permission
  
  // Category management
  CATEGORIES_CREATE = 'categories:create',
  CATEGORIES_READ = 'categories:read',
  CATEGORIES_UPDATE = 'categories:update',
  CATEGORIES_DELETE = 'categories:delete',
  
  // Order management
  ORDERS_CREATE = 'orders:create',
  ORDERS_READ = 'orders:read',
  ORDERS_UPDATE = 'orders:update',
  ORDERS_DELETE = 'orders:delete',
  ViewOrders = 'orders:read', // Alias for backward compatibility
  
  // Customer management
  CUSTOMERS_CREATE = 'customers:create',
  CUSTOMERS_READ = 'customers:read',
  CUSTOMERS_UPDATE = 'customers:update',
  CUSTOMERS_DELETE = 'customers:delete',
  
  // Content management
  ARTICLES_CREATE = 'articles:create',
  ARTICLES_READ = 'articles:read',
  ARTICLES_UPDATE = 'articles:update',
  ARTICLES_DELETE = 'articles:delete',
  
  // Slider/Carousel management (pour les images du slider sur l'accueil)
  SLIDER_READ = 'slider:read',
  SLIDER_UPDATE = 'slider:update',
  
  // Analytics
  ANALYTICS_READ = 'analytics:read',
  
  // Settings
  SETTINGS_READ = 'settings:read',
  SETTINGS_UPDATE = 'settings:update',
  
  // Super admin (all permissions)
  SUPER_ADMIN = '*'
}

export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  PRODUCT_MANAGER = 'PRODUCT_MANAGER',
  CONTENT_MANAGER = 'CONTENT_MANAGER',
  ORDER_MANAGER = 'ORDER_MANAGER'
}

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.SUPER_ADMIN]: [Permission.SUPER_ADMIN],
  
  // Admin Général : Tous les droits SAUF les statistiques financières (sauf si explicitement accordé)
  [Role.ADMIN]: [
    Permission.USERS_READ,
    Permission.PRODUCTS_CREATE,
    Permission.PRODUCTS_READ,
    Permission.PRODUCTS_UPDATE,
    Permission.PRODUCTS_DELETE,
    Permission.CATEGORIES_CREATE,
    Permission.CATEGORIES_READ,
    Permission.CATEGORIES_UPDATE,
    Permission.CATEGORIES_DELETE,
    Permission.ORDERS_CREATE,
    Permission.ORDERS_READ,
    Permission.ORDERS_UPDATE,
    Permission.ORDERS_DELETE,
    Permission.CUSTOMERS_CREATE,
    Permission.CUSTOMERS_READ,
    Permission.CUSTOMERS_UPDATE,
    Permission.CUSTOMERS_DELETE,
    Permission.ARTICLES_CREATE,
    Permission.ARTICLES_READ,
    Permission.ARTICLES_UPDATE,
    Permission.ARTICLES_DELETE,
    Permission.ANALYTICS_READ,
    Permission.SETTINGS_READ,
    Permission.SETTINGS_UPDATE
    // Note: ViewFinancials n'est PAS inclus par défaut, mais peut être ajouté manuellement
  ],
  
  // Gestionnaire Produits : Peut créer des produits et les désactiver, mais pas modifier complètement
  [Role.PRODUCT_MANAGER]: [
    Permission.PRODUCTS_CREATE,
    Permission.PRODUCTS_READ,
    // Permission.PRODUCTS_UPDATE retiré - ne peut que créer et désactiver
    // Permission.PRODUCTS_DELETE retiré - ne peut que désactiver
    Permission.CATEGORIES_READ
    // Pas d'accès aux analytics ni aux statistiques
  ],
  
  // Responsable Contenu : Gère les articles ET le slider de l'accueil
  [Role.CONTENT_MANAGER]: [
    Permission.ARTICLES_CREATE,
    Permission.ARTICLES_READ,
    Permission.ARTICLES_UPDATE,
    Permission.ARTICLES_DELETE,
    Permission.SLIDER_READ,
    Permission.SLIDER_UPDATE,
    Permission.PRODUCTS_READ // Pour référence lors de la création d'articles
  ],
  
  [Role.ORDER_MANAGER]: [
    Permission.ORDERS_READ,
    Permission.ORDERS_UPDATE,
    Permission.CUSTOMERS_READ,
    Permission.CUSTOMERS_UPDATE,
    Permission.PRODUCTS_READ,
    Permission.ANALYTICS_READ
  ]
}

export function hasPermission(userPermissions: string[], requiredPermission: Permission): boolean {
  // Super admin has all permissions
  if (userPermissions.includes(Permission.SUPER_ADMIN)) {
    return true
  }
  
  // Check specific permission
  return userPermissions.includes(requiredPermission)
}

export function hasAnyPermission(userPermissions: string[], requiredPermissions: Permission[]): boolean {
  return requiredPermissions.some(permission => hasPermission(userPermissions, permission))
}

export function hasAllPermissions(userPermissions: string[], requiredPermissions: Permission[]): boolean {
  return requiredPermissions.every(permission => hasPermission(userPermissions, permission))
}

// Helper function to get role permissions
export function getRolePermissions(roleName: string): Permission[] {
  return ROLE_PERMISSIONS[roleName as Role] || []
}
