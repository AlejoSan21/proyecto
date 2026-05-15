import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatCurrency, formatDate, formatInvoiceNumber } from './format'

export type InvoiceData = {
  store: { name: string; address: string; phone: string; nit: string }
  sale: {
    invoiceNumber: number
    date: Date
    status: string
    paymentMethod: string
    subtotal: number
    tax: number
    total: number
    cashier: string
  }
  items: {
    productName: string
    quantity: number
    unitPrice: number
    lineTotal: number
  }[]
}

export function generateInvoicePdf(data: InvoiceData): Buffer {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()

  doc.setFillColor(16, 185, 129)
  doc.rect(0, 0, pageWidth, 38, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(data.store.name, 14, 18)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`NIT: ${data.store.nit}`, 14, 26)
  doc.text(data.store.address, 14, 32)
  doc.text(data.store.phone, 14, 38)

  doc.setTextColor(30, 41, 59)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('FACTURA DE VENTA', pageWidth - 14, 50, { align: 'right' })

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  const metaY = 58
  doc.text(`No. ${formatInvoiceNumber(data.sale.invoiceNumber)}`, pageWidth - 14, metaY, {
    align: 'right',
  })
  doc.text(`Fecha: ${formatDate(data.sale.date)}`, pageWidth - 14, metaY + 6, { align: 'right' })
  doc.text(`Estado: ${data.sale.status}`, pageWidth - 14, metaY + 12, { align: 'right' })
  doc.text(`Pago: ${data.sale.paymentMethod}`, pageWidth - 14, metaY + 18, { align: 'right' })
  doc.text(`Cajero: ${data.sale.cashier}`, 14, metaY)

  autoTable(doc, {
    startY: 82,
    head: [['Producto', 'Cant.', 'Precio unit.', 'Subtotal']],
    body: data.items.map((item) => [
      item.productName,
      String(item.quantity),
      formatCurrency(item.unitPrice),
      formatCurrency(item.lineTotal),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [16, 185, 129], textColor: 255 },
    styles: { fontSize: 9, cellPadding: 3 },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { halign: 'center', cellWidth: 20 },
      2: { halign: 'right', cellWidth: 35 },
      3: { halign: 'right', cellWidth: 35 },
    },
  })

  const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
    ?.finalY ?? 120

  const totalsX = pageWidth - 14
  let y = finalY + 12

  doc.setFont('helvetica', 'normal')
  doc.text(`Subtotal: ${formatCurrency(data.sale.subtotal)}`, totalsX, y, { align: 'right' })
  y += 7
  doc.text(`Impuestos: ${formatCurrency(data.sale.tax)}`, totalsX, y, { align: 'right' })
  y += 10
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(`TOTAL: ${formatCurrency(data.sale.total)}`, totalsX, y, { align: 'right' })

  if (data.sale.status === 'ANULADA') {
    doc.setTextColor(239, 68, 68)
    doc.setFontSize(28)
    doc.text('ANULADA', pageWidth / 2, y + 25, { align: 'center', angle: 25 })
  }

  doc.setTextColor(100, 116, 139)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text(
    'Documento generado por MiBarrio — Sistema de gestión para supermercados de barrio.',
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 10,
    { align: 'center' },
  )

  return Buffer.from(doc.output('arraybuffer'))
}
