'use client'

import { useState } from 'react'
import { Store, Loader2 } from 'lucide-react'
import { loginUser } from './actions'
import styles from './login.module.css'

export default function LoginForm() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await loginUser(formData)
    
    // Si result existe, es porque hubo un error (el éxito hace redirect en el server action)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={`animate-slide-up ${styles.card}`}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <Store size={24} />
          </div>
          <h1 className={styles.title}>Bienvenido de nuevo</h1>
          <p className={styles.subtitle}>Ingresa tus credenciales para continuar</p>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <form action={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="email">Correo Electrónico</label>
            <input 
              type="email" 
              id="email" 
              name="email" 
              placeholder="admin@supermercado.com" 
              required 
              defaultValue="admin@supermercado.com"
            />
          </div>
          
          <div className={styles.formGroup}>
            <label htmlFor="password">Contraseña</label>
            <input 
              type="password" 
              id="password" 
              name="password" 
              placeholder="••••••••" 
              required 
              defaultValue="admin"
            />
          </div>

          <button 
            type="submit" 
            className={`btn-primary ${styles.button}`}
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Iniciar Sesión'}
          </button>
        </form>

        <div className={styles.demo}>
          <p><strong>Demo:</strong></p>
          <p>Super Admin — admin@supermercado.com / admin</p>
          <p>Admin — gerente@mibarrio.com / admin123</p>
          <p>Empleado — cajero@mibarrio.com / cajero123</p>
        </div>
      </div>
    </div>
  )
}
