import { requirePermission } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import TPVClient from './TPVClient'

export default async function TPVPage() {
  await requirePermission('tpv.access')

  const products = await prisma.product.findMany({
    where: { active: true, stock: { gt: 0 } },
    orderBy: { name: 'asc' },
  })

  return <TPVClient initialProducts={products} />
}
