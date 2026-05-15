import { requireSession } from '@/lib/auth'
import { hasPermission } from '@/lib/permissions'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import CajaClient from './CajaClient'

export default async function CajaPage() {
  const session = await requireSession()

  if (!hasPermission(session.role, 'cash.view')) {
    redirect('/dashboard/tpv')
  }

  const [register, movements] = await Promise.all([
    prisma.cashRegister.findFirst(),
    prisma.cashMovement.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
  ])

  return (
    <CajaClient
      balance={register?.balance ?? 0}
      movements={movements.map((m) => ({
        id: m.id,
        type: m.type,
        amount: m.amount,
        description: m.description,
        createdAt: m.createdAt.toISOString(),
      }))}
      canAdjust={hasPermission(session.role, 'cash.adjust')}
    />
  )
}
