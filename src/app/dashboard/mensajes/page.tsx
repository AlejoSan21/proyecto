import { requirePermission } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import MensajesClient from './MensajesClient'

export default async function MensajesPage() {
  await requirePermission('messages.view')

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <MensajesClient
      messages={messages.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        message: m.message,
        read: m.read,
        createdAt: m.createdAt.toISOString(),
      }))}
    />
  )
}
