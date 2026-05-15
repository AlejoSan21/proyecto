'use server'

import { prisma } from '@/lib/prisma'

export async function submitContact(formData: FormData) {
  const name = (formData.get('name') as string)?.trim()
  const email = (formData.get('email') as string)?.trim()
  const message = (formData.get('message') as string)?.trim()

  if (!name || !email || !message) {
    return { error: 'Todos los campos son obligatorios' }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Correo electrónico inválido' }
  }

  await prisma.contactMessage.create({
    data: { name, email, message },
  })

  return { success: true }
}
