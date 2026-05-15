import { requireSession } from '@/lib/auth'
import { hasPermission } from '@/lib/permissions'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import VentasClient from './VentasClient'

export default async function VentasPage() {
  const session = await requireSession()
  const canViewAll = hasPermission(session.role, 'sales.view_all')
  const canViewOwn = hasPermission(session.role, 'sales.view_own')

  if (!canViewAll && !canViewOwn) {
    redirect('/dashboard/tpv')
  }

  const sales = await prisma.sale.findMany({
    where: canViewAll ? {} : { userId: session.id },
    orderBy: { date: 'desc' },
    include: { user: { select: { name: true } } },
    take: 100,
  })

  const canVoid = hasPermission(session.role, 'sales.void')

  return (
    <VentasClient
      sales={sales.map((s) => ({
        id: s.id,
        invoiceNumber: s.invoiceNumber,
        total: s.total,
        status: s.status,
        paymentMethod: s.paymentMethod,
        date: s.date.toISOString(),
        cashier: s.user.name,
      }))}
      canVoid={canVoid}
    />
  )
}
