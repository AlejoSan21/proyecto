import { requirePermission } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import ProductosClient from './ProductosClient'

export default async function ProductosPage() {
  await requirePermission('products.manage')

  const products = await prisma.product.findMany({
    orderBy: { name: 'asc' },
  })

  return <ProductosClient products={products} />
}
