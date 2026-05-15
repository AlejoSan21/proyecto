'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'

export async function loginUser(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Correo y contraseña son requeridos' }
  }

  const user = await prisma.user.findUnique({ where: { email } })

  if (!user || user.password !== password || !user.active) {
    return { error: 'Credenciales inválidas o usuario inactivo' }
  }

  const sessionData = JSON.stringify({
    id: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
  })

  const cookieStore = await cookies()
  cookieStore.set('supermercado_session', sessionData, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
  })

  if (user.role === 'EMPLEADO') {
    redirect('/dashboard/tpv')
  }
  redirect('/dashboard')
}

export async function logoutUser() {
  const cookieStore = await cookies()
  cookieStore.delete('supermercado_session')
  redirect('/login')
}
