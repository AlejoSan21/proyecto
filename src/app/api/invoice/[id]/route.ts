import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { hasPermission } from '@/lib/permissions'
import { prisma } from '@/lib/prisma'
import { generateInvoicePdf } from '@/lib/invoice-pdf'
import { formatInvoiceNumber } from '@/lib/format'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const { id } = await params

  const sale = await prisma.sale.findUnique({
    where: { id },
    include: {
      items: true,
      user: { select: { name: true } },
    },
  })

  if (!sale) {
    return NextResponse.json({ error: 'Venta no encontrada' }, { status: 404 })
  }

  const canViewAll = hasPermission(session.role, 'sales.view_all')
  const canViewOwn = hasPermission(session.role, 'sales.view_own')

  if (!canViewAll && !(canViewOwn && sale.userId === session.id)) {
    return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })
  }

  const store = await prisma.storeConfig.findUnique({ where: { id: 'default' } })

  const pdf = generateInvoicePdf({
    store: {
      name: store?.name ?? 'MiBarrio',
      address: store?.address ?? '',
      phone: store?.phone ?? '',
      nit: store?.nit ?? '',
    },
    sale: {
      invoiceNumber: sale.invoiceNumber,
      date: sale.date,
      status: sale.status,
      paymentMethod: sale.paymentMethod,
      subtotal: sale.subtotal,
      tax: sale.tax,
      total: sale.total,
      cashier: sale.user.name,
    },
    items: sale.items.map((item) => ({
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  })

  const filename = `${formatInvoiceNumber(sale.invoiceNumber).replace(/\s/g, '')}.pdf`

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}
