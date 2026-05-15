import Link from 'next/link'
import { ShoppingCart, ArrowRight } from 'lucide-react'
import styles from './Hero.module.css'

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={`container ${styles.container}`}>
        <div className={styles.content}>
          <div className={`animate-slide-up ${styles.badge}`}>
            <ShoppingCart size={16} />
            <span>La solución para tu negocio</span>
          </div>
          <h1 className="animate-slide-up">
            Potencia las ventas de tu <span className="text-primary">Supermercado</span>
          </h1>
          <p className="animate-slide-up text-muted">
            Gestiona tu inventario, agiliza tus ventas con nuestro punto de venta intuitivo, 
            y mantén el control de tus ingresos, todo desde un solo lugar.
          </p>
          <div className={`${styles.actions} animate-slide-up`}>
            <Link href="/login" className="btn-primary">
              Comenzar ahora
              <ArrowRight size={18} />
            </Link>
            <a href="#features" className="btn-secondary">
              Descubrir más
            </a>
          </div>
        </div>
        <div className={`${styles.imageWrapper} animate-slide-up`}>
          {/* Un placeholder decorativo que represente un dashboard/TPV */}
          <div className={styles.mockup}>
            <div className={styles.mockupHeader}>
              <div className={styles.dots}>
                <span></span><span></span><span></span>
              </div>
            </div>
            <div className={styles.mockupBody}>
              <div className={styles.mockupSidebar}></div>
              <div className={styles.mockupMain}>
                <div className={styles.mockupCard}></div>
                <div className={styles.mockupCard}></div>
                <div className={styles.mockupCard}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
