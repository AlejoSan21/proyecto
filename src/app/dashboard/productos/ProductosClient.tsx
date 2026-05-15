'use client'

import { useState } from 'react'
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react'
import { saveProduct, deleteProduct } from '../actions'
import { formatCurrency } from '@/lib/format'
import dashStyles from '../dashboard.module.css'

type Product = {
  id: string
  name: string
  price: number
  stock: number
  category: string
  barcode: string
  active: boolean
}

type Props = { products: Product[] }

const emptyForm = {
  id: '',
  name: '',
  price: '',
  stock: '',
  category: '',
  barcode: '',
  active: true,
}

export default function ProductosClient({ products }: Props) {
  const [list, setList] = useState(products)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const filtered = list.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search) ||
      p.category.toLowerCase().includes(search.toLowerCase()),
  )

  function openCreate() {
    setForm(emptyForm)
    setError(null)
    setModalOpen(true)
  }

  function openEdit(product: Product) {
    setForm({
      id: product.id,
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      category: product.category,
      barcode: product.barcode,
      active: product.active,
    })
    setError(null)
    setModalOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const fd = new FormData()
    if (form.id) fd.set('id', form.id)
    fd.set('name', form.name)
    fd.set('price', form.price)
    fd.set('stock', form.stock)
    fd.set('category', form.category)
    fd.set('barcode', form.barcode)
    fd.set('active', String(form.active))

    const result = await saveProduct(fd)
    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    const updated: Product = {
      id: form.id || crypto.randomUUID(),
      name: form.name,
      price: parseFloat(form.price),
      stock: parseInt(form.stock, 10),
      category: form.category,
      barcode: form.barcode,
      active: form.active,
    }

    if (form.id) {
      setList((prev) => prev.map((p) => (p.id === form.id ? updated : p)))
    } else {
      window.location.reload()
    }
    setModalOpen(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Desactivar este producto?')) return
    await deleteProduct(id)
    setList((prev) => prev.map((p) => (p.id === id ? { ...p, active: false } : p)))
  }

  return (
    <div>
      <header className={dashStyles.pageHeader}>
        <h1>Productos</h1>
        <p>Gestiona inventario, precios y códigos de barras</p>
      </header>

      <div className={dashStyles.toolbar}>
        <input
          type="search"
          placeholder="Buscar producto..."
          className={dashStyles.searchInput}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="button" className="btn-primary" onClick={openCreate}>
          <Plus size={18} />
          Nuevo producto
        </button>
      </div>

      <div className={dashStyles.tableWrap}>
        <table className={dashStyles.table}>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Código</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.id} style={{ opacity: product.active ? 1 : 0.5 }}>
                <td>{product.name}</td>
                <td>{product.category}</td>
                <td>{product.barcode}</td>
                <td>{formatCurrency(product.price)}</td>
                <td>
                  <span
                    className={`${dashStyles.badge} ${
                      product.stock <= 10 ? dashStyles.badgeWarning : dashStyles.badgeSuccess
                    }`}
                  >
                    {product.stock}
                  </span>
                </td>
                <td>{product.active ? 'Activo' : 'Inactivo'}</td>
                <td>
                  <div className={dashStyles.actions}>
                    <button
                      type="button"
                      className={dashStyles.btnIcon}
                      onClick={() => openEdit(product)}
                    >
                      <Pencil size={16} />
                    </button>
                    {product.active && (
                      <button
                        type="button"
                        className={`${dashStyles.btnIcon} ${dashStyles.btnIconDanger}`}
                        onClick={() => handleDelete(product.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className={dashStyles.modalOverlay} onClick={() => setModalOpen(false)}>
          <div className={dashStyles.modal} onClick={(e) => e.stopPropagation()}>
            <h2>{form.id ? 'Editar producto' : 'Nuevo producto'}</h2>
            {error && <div className={dashStyles.alertError}>{error}</div>}
            <form onSubmit={handleSubmit} className={dashStyles.formGrid}>
              <div className={dashStyles.formGroup}>
                <label>Nombre</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className={dashStyles.formGroup}>
                <label>Categoría</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                />
              </div>
              <div className={dashStyles.formGroup}>
                <label>Código de barras</label>
                <input
                  value={form.barcode}
                  onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                  required
                />
              </div>
              <div className={dashStyles.formGroup}>
                <label>Precio (COP)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className={dashStyles.formGroup}>
                <label>Stock</label>
                <input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  required
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                Producto activo
              </label>
              <div className={dashStyles.formActions}>
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? <Loader2 size={18} className={dashStyles.spin} /> : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
