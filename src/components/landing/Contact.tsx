import { Mail, Phone, MapPin } from 'lucide-react'
import ContactForm from './ContactForm'
import styles from './Contact.module.css'

export default function Contact() {
  return (
    <section id="contact" className={styles.contact}>
      <div className={`container ${styles.container}`}>
        <div className={styles.info}>
          <h2 className={styles.title}>¿Listo para modernizar tu negocio?</h2>
          <p className="text-muted mb-8">
            Contáctanos para obtener una demostración gratuita de nuestro sistema 
            o para resolver cualquier duda que tengas.
          </p>
          
          <div className={styles.contactMethods}>
            <div className={styles.method}>
              <div className={styles.iconBox}><Phone size={20} /></div>
              <div>
                <h4>Teléfono</h4>
                <p className="text-muted">+57 (300) 123-4567</p>
              </div>
            </div>
            <div className={styles.method}>
              <div className={styles.iconBox}><Mail size={20} /></div>
              <div>
                <h4>Correo</h4>
                <p className="text-muted">info@mibarrio.app</p>
              </div>
            </div>
            <div className={styles.method}>
              <div className={styles.iconBox}><MapPin size={20} /></div>
              <div>
                <h4>Ubicación</h4>
                <p className="text-muted">Bogotá, Colombia</p>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.formWrapper}>
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
