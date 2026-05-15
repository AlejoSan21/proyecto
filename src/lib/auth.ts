import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import type { Permission } from './permissions'
import { canAccessRoute, hasPermission } from './permissions'

export type SessionUser = {
  id: string
  role: string
  name: string
  email?: string
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const raw = cookieStore.get('supermercado_session')?.value
  if (!raw) return null
  try {
    return JSON.parse(raw) as SessionUser
  } catch {
    return null
  }
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession()
  if (!session) redirect('/login')
  return session
}

export async function requirePermission(permission: Permission): Promise<SessionUser> {
  const session = await requireSession()
  if (!hasPermission(session.role, permission)) {
    redirect('/dashboard/tpv')
  }
  return session
}

export async function requireRouteAccess(pathname: string): Promise<SessionUser> {
  const session = await requireSession()
  if (!canAccessRoute(session.role, pathname)) {
    if (hasPermission(session.role, 'tpv.access')) redirect('/dashboard/tpv')
    redirect('/login')
  }
  return session
}
