'use client'

import { useState } from 'react'
import { Wallet, Loader2 } from 'lucide-react'
import { adjustCash } from '../actions'
import { formatCurrency, formatDate } from '@/lib/format'
import dashStyles from '../dashboard.module.css'

type Movement = {
  id: string
  type: string
  amount: number
  description: string
  createdAt: string
}

type Props = {
  balance: number
  movements: Movement[]
  canAdjust: boolean
}

const TYPE_LABELS: Record<string, string> = {
  VENTA: 'Venta',
  ANULACION: 'Anulación',
  AJUSTE: 'Ajuste',
  APERTURA: 'Apertura',
}

export default function CajaClient({ balance, movements, canAdjust }: Props) {
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleAdjust(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)
    const result = await adjustCash(parseFloat(amount), description)
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setSuccess(true)
    setAmount('')
    setDescription('')
    window.location.reload()
  }

  return (
    <div>
      <header className={dashStyles.pageHeader}>
        <h1>Caja</h1>
        <p>Control de efectivo y movimientos</p>
      </header>

      <div className={dashStyles.statsGrid} style={{ maxWidth: 400 }}>
        <div className={dashStyles.statCard}>
          <Wallet className={dashStyles.statIcon} size={28} />
          <p className={dashStyles.statLabel}>Saldo actual</p>
          <p className={dashStyles.statValue}>{formatCurrency(balance)}</p>
        </div>
      </div>

      {canAdjust && (
        <div className="card" style={{ maxWidth: 480, marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Ajuste manual de caja</h3>
          {error && <div className={dashStyles.alertError}>{error}</div>}
          {success && (
            <div style={{ background: '#d1fae5', color: '#065f46', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1rem' }}>
              Ajuste registrado correctamente
            </div>
          )}
          <form onSubmit={handleAdjust} className={dashStyles.formGrid}>
            <div className={dashStyles.formGroup}>
              <label>Monto (+ ingreso / − egreso)</label>
              <input
                type="number"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Ej. 50000 o -20000"
                required
              />
            </div>
            <div className={dashStyles.formGroup}>
              <label>Descripción</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Motivo del ajuste"
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <Loader2 size={18} className={dashStyles.spin} /> : 'Registrar ajuste'}
            </button>
          </form>
        </div>
      )}

      <h3 style={{ marginBottom: '1rem' }}>Últimos movimientos</h3>
      <div className={dashStyles.tableWrap}>
        <table className={dashStyles.table}>
          <thead>
            <tr>
              <th>Tipo</th>
              <th>Descripción</th>
              <th>Monto</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {movements.length === 0 ? (
              <tr>
                <td colSpan={4} className={dashStyles.empty}>
                  Sin movimientos registrados
                </td>
              </tr>
            ) : (
              movements.map((m) => (
                <tr key={m.id}>
                  <td>
                    <span className={dashStyles.badge}>{TYPE_LABELS[m.type] ?? m.type}</span>
                  </td>
                  <td>{m.description}</td>
                  <td style={{ color: m.amount >= 0 ? '#059669' : '#dc2626', fontWeight: 600 }}>
                    {m.amount >= 0 ? '+' : ''}
                    {formatCurrency(m.amount)}
                  </td>
                  <td>{formatDate(m.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
