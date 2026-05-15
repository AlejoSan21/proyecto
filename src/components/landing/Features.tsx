import { Store, Barcode, FileText, UserCog, TrendingUp, ShieldCheck } from 'lucide-react'
import styles from './Features.module.css'

const features = [
  {
    icon: <Barcode size={24} />,
    title: 'Punto de Venta Rápido',
    description: 'Registra ventas rápidamente escaneando códigos de barras o buscando productos.',
  },
  {
    icon: <Store size={24} />,
    title: 'Control de Inventario',
    description: 'Mantén el stock actualizado en tiempo real. Nunca te quedes sin tus productos más vendidos.',
  },
  {
    icon: <FileText size={24} />,
    title: 'Facturas en PDF',
    description: 'Genera tickets y facturas profesionales en formato PDF con un solo clic.',
  },
  {
    icon: <UserCog size={24} />,
    title: 'Gestión de Roles',
    description: 'Controla quién tiene acceso a qué. Perfiles para Superadmin, Admin y Empleado.',
  },
  {
    icon: <TrendingUp size={24} />,
    title: 'Arqueo de Caja',
    description: 'Lleva el control de ingresos, cuadre de caja diario y anulación de ventas segura.',
  },
  {
    icon: <ShieldCheck size={24} />,
    title: 'Seguro y Confiable',
    description: 'Tus datos están protegidos. Sistema diseñado para evitar errores en caja y stock.',
  },
]

export default function Features() {
  return (
    <section id="features" className={styles.features}>
      <div className="container text-center">
        <h2 className={styles.sectionTitle}>Todo lo que necesitas para tu negocio</h2>
        <p className={styles.sectionSubtitle}>
          Simplificamos las operaciones de tu supermercado con herramientas fáciles de usar.
        </p>

        <div className={styles.grid}>
          {features.map((feature, idx) => (
            <div key={idx} className={`card ${styles.card}`}>
              <div className={styles.iconWrapper}>
                {feature.icon}
              </div>
              <h3 className={styles.cardTitle}>{feature.title}</h3>
              <p className="text-muted">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
