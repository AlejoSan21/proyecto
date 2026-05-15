'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Receipt,
  Wallet,
  Mail,
  Store,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { logoutUser } from '@/app/login/actions'
import type { Permission } from '@/lib/permissions'
import { hasPermission } from '@/lib/permissions'
import styles from './Sidebar.module.css'

type NavItem = {
  href: string
  label: string
  icon: React.ComponentType<{ size?: number }>
  permission: Permission
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Resumen', icon: LayoutDashboard, permission: 'dashboard.view' },
  { href: '/dashboard/tpv', label: 'Punto de venta', icon: ShoppingCart, permission: 'tpv.access' },
  { href: '/dashboard/ventas', label: 'Ventas', icon: Receipt, permission: 'sales.view_all' },
  { href: '/dashboard/productos', label: 'Productos', icon: Package, permission: 'products.manage' },
  { href: '/dashboard/usuarios', label: 'Usuarios', icon: Users, permission: 'users.manage' },
  { href: '/dashboard/caja', label: 'Caja', icon: Wallet, permission: 'cash.view' },
  { href: '/dashboard/mensajes', label: 'Mensajes', icon: Mail, permission: 'messages.view' },
]

type Props = {
  userName: string
  role: string
}

export default function Sidebar({ userName, role }: Props) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.permission === 'sales.view_all') {
      return hasPermission(role, 'sales.view_all') || hasPermission(role, 'sales.view_own')
    }
    return hasPermission(role, item.permission)
  })

  const roleLabel =
    role === 'SUPERADMIN' ? 'Super Admin' : role === 'ADMIN' ? 'Administrador' : 'Empleado'

  return (
    <>
      <button
        type="button"
        className={styles.mobileToggle}
        onClick={() => setOpen(!open)}
        aria-label="Menú"
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      {open && <div className={styles.overlay} onClick={() => setOpen(false)} aria-hidden />}

      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <div className={styles.brand}>
          <Store size={22} />
          <span>MiBarrio</span>
        </div>

        <div className={styles.user}>
          <p className={styles.userName}>{userName}</p>
          <span className={styles.roleBadge}>{roleLabel}</span>
        </div>

        <nav className={styles.nav}>
          {visibleItems.map((item) => {
            const Icon = item.icon
            const active =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${active ? styles.active : ''}`}
                onClick={() => setOpen(false)}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <form action={logoutUser} className={styles.logout}>
          <button type="submit" className={styles.logoutBtn}>
            <LogOut size={18} />
            Cerrar sesión
          </button>
        </form>
      </aside>
    </>
  )
}
