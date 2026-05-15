import { requirePermission } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/format'
import { Package, Receipt, Wallet, TrendingUp } from 'lucide-react'
import styles from './dashboard.module.css'

export default async function DashboardPage() {
  await requirePermission('dashboard.view')

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [salesToday, totalProducts, lowStock, cashRegister, recentSales] = await Promise.all([
    prisma.sale.aggregate({
      where: { status: 'COMPLETADA', date: { gte: today } },
      _sum: { total: true },
      _count: true,
    }),
    prisma.product.count({ where: { active: true } }),
    prisma.product.count({ where: { active: true, stock: { lte: 10 } } }),
    prisma.cashRegister.findFirst(),
    prisma.sale.findMany({
      take: 5,
      orderBy: { date: 'desc' },
      include: { user: { select: { name: true } } },
    }),
  ])

  const stats = [
    {
      label: 'Ventas hoy',
      value: formatCurrency(salesToday._sum.total ?? 0),
      sub: `${salesToday._count} transacciones`,
      icon: TrendingUp,
    },
    {
      label: 'Saldo en caja',
      value: formatCurrency(cashRegister?.balance ?? 0),
      sub: 'Efectivo disponible',
      icon: Wallet,
    },
    {
      label: 'Productos activos',
      value: String(totalProducts),
      sub: `${lowStock} con stock bajo`,
      icon: Package,
    },
    {
      label: 'Facturas recientes',
      value: String(recentSales.length),
      sub: 'Últimas registradas',
      icon: Receipt,
    },
  ]

  return (
    <div>
      <header className={styles.pageHeader}>
        <h1>Panel de control</h1>
        <p>Resumen general de tu supermercado</p>
      </header>

      <div className={styles.statsGrid}>
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className={styles.statCard}>
              <Icon className={styles.statIcon} size={28} />
              <p className={styles.statLabel}>{stat.label}</p>
              <p className={styles.statValue}>{stat.value}</p>
              <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                {stat.sub}
              </p>
            </div>
          )
        })}
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Factura</th>
              <th>Cajero</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {recentSales.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.empty}>
                  No hay ventas registradas aún
                </td>
              </tr>
            ) : (
              recentSales.map((sale) => (
                <tr key={sale.id}>
                  <td>FAC-{String(sale.invoiceNumber).padStart(6, '0')}</td>
                  <td>{sale.user.name}</td>
                  <td>{formatCurrency(sale.total)}</td>
                  <td>
                    <span
                      className={`${styles.badge} ${
                        sale.status === 'COMPLETADA' ? styles.badgeSuccess : styles.badgeDanger
                      }`}
                    >
                      {sale.status}
                    </span>
                  </td>
                  <td>{new Date(sale.date).toLocaleString('es-CO')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
