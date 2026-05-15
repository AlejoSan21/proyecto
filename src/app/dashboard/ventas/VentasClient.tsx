'use client'

import { useState } from 'react'
import { Download, Ban, Loader2 } from 'lucide-react'
import { voidSale } from '../actions'
import { formatCurrency, formatDate, formatInvoiceNumber } from '@/lib/format'
import dashStyles from '../dashboard.module.css'

type SaleRow = {
  id: string
  invoiceNumber: number
  total: number
  status: string
  paymentMethod: string
  date: string
  cashier: string
}

type Props = {
  sales: SaleRow[]
  canVoid: boolean
}

export default function VentasClient({ sales, canVoid }: Props) {
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [list, setList] = useState(sales)

  async function handleVoid(id: string) {
    if (!confirm('¿Anular esta venta? Se restaurará el stock y se descontará de la caja.')) return
    setLoadingId(id)
    setError(null)
    const result = await voidSale(id)
    setLoadingId(null)
    if (result.error) {
      setError(result.error)
      return
    }
    setList((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'ANULADA' } : s)),
    )
  }

  return (
    <div>
      <header className={dashStyles.pageHeader}>
        <h1>Ventas</h1>
        <p>Historial de facturas, descargas PDF y anulaciones</p>
      </header>

      {error && <div className={dashStyles.alertError}>{error}</div>}

      <div className={dashStyles.tableWrap}>
        <table className={dashStyles.table}>
          <thead>
            <tr>
              <th>Factura</th>
              <th>Cajero</th>
              <th>Total</th>
              <th>Pago</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr>
                <td colSpan={7} className={dashStyles.empty}>
                  No hay ventas registradas
                </td>
              </tr>
            ) : (
              list.map((sale) => (
                <tr key={sale.id}>
                  <td>{formatInvoiceNumber(sale.invoiceNumber)}</td>
                  <td>{sale.cashier}</td>
                  <td>{formatCurrency(sale.total)}</td>
                  <td>{sale.paymentMethod}</td>
                  <td>
                    <span
                      className={`${dashStyles.badge} ${
                        sale.status === 'COMPLETADA'
                          ? dashStyles.badgeSuccess
                          : dashStyles.badgeDanger
                      }`}
                    >
                      {sale.status}
                    </span>
                  </td>
                  <td>{formatDate(sale.date)}</td>
                  <td>
                    <div className={dashStyles.actions}>
                      <a
                        href={`/api/invoice/${sale.id}`}
                        className={dashStyles.btnIcon}
                        title="Descargar PDF"
                        download
                      >
                        <Download size={16} />
                      </a>
                      {canVoid && sale.status === 'COMPLETADA' && (
                        <button
                          type="button"
                          className={`${dashStyles.btnIcon} ${dashStyles.btnIconDanger}`}
                          title="Anular venta"
                          disabled={loadingId === sale.id}
                          onClick={() => handleVoid(sale.id)}
                        >
                          {loadingId === sale.id ? (
                            <Loader2 size={16} className={dashStyles.spin} />
                          ) : (
                            <Ban size={16} />
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
