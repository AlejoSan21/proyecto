import { Store } from 'lucide-react'
import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.container}`}>
        <div className={styles.brand}>
          <div className={styles.logo}>
            <Store className="text-primary" size={28} />
            <span>MiBarrio</span>
          </div>
          <p className="text-muted">
            Transformando la forma en que los tenderos y dueños de supermercados administran sus negocios.
          </p>
        </div>
        
        <div className={styles.links}>
          <h4>Producto</h4>
          <ul>
            <li><a href="#features">Características</a></li>
            <li><a href="#precios">Precios</a></li>
            <li><a href="#contacto">Contacto</a></li>
          </ul>
        </div>
        
        <div className={styles.links}>
          <h4>Legal</h4>
          <ul>
            <li><a href="#">Términos de servicio</a></li>
            <li><a href="#">Política de privacidad</a></li>
          </ul>
        </div>
      </div>
      <div className={styles.bottom}>
        <p className="text-muted text-center">
          &copy; {new Date().getFullYear()} MiBarrio App. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  )
}
