'use client'

import { useState } from 'react'
import { Loader2, CheckCircle2 } from 'lucide-react'
import { submitContact } from '@/app/contact/actions'
import styles from './Contact.module.css'

export default function ContactForm() {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    setSuccess(false)
    const result = await submitContact(formData)
    setLoading(false)
    if (result?.error) {
      setError(result.error)
      return
    }
    setSuccess(true)
  }

  return (
    <form className={`card ${styles.form}`} action={handleSubmit}>
      <h3>Envíanos un mensaje</h3>

      {error && <div className={styles.alertError}>{error}</div>}
      {success && (
        <div className={styles.alertSuccess}>
          <CheckCircle2 size={18} />
          Mensaje enviado. Te contactaremos pronto.
        </div>
      )}

      <div className={styles.formGroup}>
        <label htmlFor="name">Nombre completo</label>
        <input type="text" id="name" name="name" placeholder="Ej. Juan Pérez" required disabled={loading} />
      </div>
      <div className={styles.formGroup}>
        <label htmlFor="email">Correo electrónico</label>
        <input type="email" id="email" name="email" placeholder="juan@ejemplo.com" required disabled={loading} />
      </div>
      <div className={styles.formGroup}>
        <label htmlFor="message">Mensaje</label>
        <textarea id="message" name="message" rows={4} placeholder="¿En qué te podemos ayudar?" required disabled={loading} />
      </div>
      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? <Loader2 size={18} className="spin" /> : 'Enviar Mensaje'}
      </button>
    </form>
  )
}
