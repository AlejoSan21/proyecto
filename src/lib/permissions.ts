export type Role = 'SUPERADMIN' | 'ADMIN' | 'EMPLEADO'

export type Permission =
  | 'dashboard.view'
  | 'products.manage'
  | 'users.manage'
  | 'users.manage_superadmin'
  | 'sales.view_all'
  | 'sales.view_own'
  | 'sales.void'
  | 'sales.create'
  | 'cash.view'
  | 'cash.adjust'
  | 'messages.view'
  | 'tpv.access'

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  SUPERADMIN: [
    'dashboard.view',
    'products.manage',
    'users.manage',
    'users.manage_superadmin',
    'sales.view_all',
    'sales.void',
    'sales.create',
    'cash.view',
    'cash.adjust',
    'messages.view',
    'tpv.access',
  ],
  ADMIN: [
    'dashboard.view',
    'products.manage',
    'users.manage',
    'sales.view_all',
    'sales.void',
    'sales.create',
    'cash.view',
    'cash.adjust',
    'messages.view',
    'tpv.access',
  ],
  EMPLEADO: ['sales.view_own', 'sales.create', 'tpv.access'],
}

export function hasPermission(role: string, permission: Permission): boolean {
  const permissions = ROLE_PERMISSIONS[role as Role]
  if (!permissions) return false
  return permissions.includes(permission)
}

export function canAccessRoute(role: string, pathname: string): boolean {
  if (pathname.startsWith('/dashboard/tpv')) return hasPermission(role, 'tpv.access')
  if (pathname === '/dashboard' || pathname === '/dashboard/') {
    return hasPermission(role, 'dashboard.view')
  }
  if (pathname.startsWith('/dashboard/productos')) return hasPermission(role, 'products.manage')
  if (pathname.startsWith('/dashboard/usuarios')) return hasPermission(role, 'users.manage')
  if (pathname.startsWith('/dashboard/ventas')) {
    return hasPermission(role, 'sales.view_all') || hasPermission(role, 'sales.view_own')
  }
  if (pathname.startsWith('/dashboard/caja')) {
    return hasPermission(role, 'cash.view') || hasPermission(role, 'cash.adjust')
  }
  if (pathname.startsWith('/dashboard/mensajes')) return hasPermission(role, 'messages.view')
  return false
}
