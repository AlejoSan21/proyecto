import { requirePermission } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import UsuariosClient from './UsuariosClient'

export default async function UsuariosPage() {
  const session = await requirePermission('users.manage')

  const users = await prisma.user.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      createdAt: true,
    },
  })

  return (
    <UsuariosClient
      users={users.map(({ createdAt: _, ...u }) => u)}
      currentUserId={session.id}
      currentRole={session.role}
    />
  )
}
