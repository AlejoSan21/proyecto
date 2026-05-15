import { Metadata } from 'next'
import LoginForm from './LoginForm'

export const metadata: Metadata = {
  title: 'Iniciar Sesión - MiBarrio',
  description: 'Ingresa al sistema de gestión.',
}

export default function LoginPage() {
  return <LoginForm />
}
