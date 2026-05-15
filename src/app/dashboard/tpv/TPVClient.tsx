'use client'

import { useMemo, useState } from 'react'
import { Search, Plus, Minus, Trash2, ShoppingBag, Loader2, CheckCircle2 } from 'lucide-react'
import { createSale, searchProducts } from '../actions'
import { formatCurrency } from '@/lib/format'
import dashStyles from '../dashboard.module.css'
import styles from './tpv.module.css'

type Product = {
  id: string
  name: string
  price: number
  stock: number
  category: string
  barcode: string
}

type CartItem = Product & { quantity: number }

type Props = {
  initialProducts: Product[]
}

export default function TPVClient({ initialProducts }: Props) {
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [paymentMethod, setPaymentMethod] = useState('EFECTIVO')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastSale, setLastSale] = useState<{ id: string; invoiceNumber: number } | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return initialProducts.slice(0, 12)
    return initialProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.barcode.includes(q) ||
          p.category.toLowerCase().includes(q),
      )
      .slice(0, 12)
  }, [query, initialProducts])

  const displayProducts = searchResults.length > 0 ? searchResults : filtered

  async function handleSearch(value: string) {
    setQuery(value)
    setSearchResults([])
    if (value.trim().length >= 2) {
      const results = await searchProducts(value)
      setSearchResults(results as Product[])
    }
  }

  function addToCart(product: Product) {
    setError(null)
    setLastSale(null)
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id)
      if (existing) {
        if (existing.quantity >= product.stock) {
          setError(`Stock máximo alcanzado para ${product.name}`)
          return prev
        }
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        )
      }
      return [...prev, { ...product, quantity: 1 }]
    })
  }

  function updateQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.id !== id) return i
          const next = i.quantity + delta
          if (next <= 0) return null
          if (next > i.stock) {
            setError(`Stock máximo: ${i.stock}`)
            return i
          }
          return { ...i, quantity: next }
        })
        .filter(Boolean) as CartItem[],
    )
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0)

  async function checkout() {
    setLoading(true)
    setError(null)
    const result = await createSale({
      items: cart.map((i) => ({ productId: i.id, quantity: i.quantity })),
      paymentMethod,
    })
    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    if (result.saleId && result.invoiceNumber) {
      setLastSale({ id: result.saleId, invoiceNumber: result.invoiceNumber })
      setCart([])
    }
  }

  return (
    <div className={styles.tpv}>
      <header className={dashStyles.pageHeader}>
        <h1>Punto de venta</h1>
        <p>Busca productos y registra ventas rápidamente</p>
      </header>

      <div className={styles.grid}>
        <section className={styles.catalog}>
          <div className={styles.searchBar}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar por nombre, código o categoría..."
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.productGrid}>
            {displayProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                className={styles.productCard}
                onClick={() => addToCart(product)}
              >
                <span className={styles.productCategory}>{product.category}</span>
                <h3>{product.name}</h3>
                <p className={styles.productPrice}>{formatCurrency(product.price)}</p>
                <span className={styles.productStock}>Stock: {product.stock}</span>
              </button>
            ))}
          </div>
        </section>

        <aside className={styles.cart}>
          <h2>
            <ShoppingBag size={20} />
            Carrito ({cart.length})
          </h2>

          {lastSale && (
            <div className={styles.successBox}>
              <CheckCircle2 size={18} />
              <div>
                <p>Venta registrada — FAC-{String(lastSale.invoiceNumber).padStart(6, '0')}</p>
                <a
                  href={`/api/invoice/${lastSale.id}`}
                  className={styles.downloadLink}
                  download
                >
                  Descargar factura PDF
                </a>
              </div>
            </div>
          )}

          <ul className={styles.cartList}>
            {cart.length === 0 ? (
              <li className={styles.emptyCart}>Agrega productos al carrito</li>
            ) : (
              cart.map((item) => (
                <li key={item.id} className={styles.cartItem}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>{formatCurrency(item.price)} c/u</p>
                  </div>
                  <div className={styles.qtyControls}>
                    <button type="button" onClick={() => updateQty(item.id, -1)}>
                      <Minus size={14} />
                    </button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => updateQty(item.id, 1)}>
                      <Plus size={14} />
                    </button>
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => setCart((p) => p.filter((i) => i.id !== item.id))}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <span className={styles.lineTotal}>
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))
            )}
          </ul>

          <div className={styles.checkout}>
            <label htmlFor="payment">Método de pago</label>
            <select
              id="payment"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="EFECTIVO">Efectivo</option>
              <option value="TARJETA">Tarjeta</option>
              <option value="TRANSFERENCIA">Transferencia</option>
            </select>

            <div className={styles.totalRow}>
              <span>Total</span>
              <strong>{formatCurrency(total)}</strong>
            </div>

            <button
              type="button"
              className="btn-primary w-full"
              disabled={cart.length === 0 || loading}
              onClick={checkout}
            >
              {loading ? <Loader2 size={18} className={dashStyles.spin} /> : 'Cobrar venta'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
