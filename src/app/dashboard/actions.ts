'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requirePermission, requireSession } from '@/lib/auth'

async function getCashRegister() {
  let register = await prisma.cashRegister.findFirst()
  if (!register) {
    register = await prisma.cashRegister.create({ data: { balance: 0 } })
  }
  return register
}

export async function createSale(data: {
  items: { productId: string; quantity: number }[]
  paymentMethod: string
}) {
  const session = await requirePermission('sales.create')

  if (!data.items.length) {
    return { error: 'El carrito está vacío' }
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: {
          id: { in: data.items.map((i) => i.productId) },
          active: true,
        },
      })

      if (products.length !== data.items.length) {
        throw new Error('Uno o más productos no están disponibles')
      }

      const productMap = new Map(products.map((p) => [p.id, p]))
      let subtotal = 0
      const lineItems: {
        productId: string
        productName: string
        quantity: number
        unitPrice: number
        lineTotal: number
      }[] = []

      for (const item of data.items) {
        const product = productMap.get(item.productId)
        if (!product) throw new Error('Producto no encontrado')
        if (product.stock < item.quantity) {
          throw new Error(`Stock insuficiente para ${product.name}`)
        }
        const lineTotal = product.price * item.quantity
        subtotal += lineTotal
        lineItems.push({
          productId: product.id,
          productName: product.name,
          quantity: item.quantity,
          unitPrice: product.price,
          lineTotal,
        })
      }

      const tax = 0
      const total = subtotal + tax

      const lastSale = await tx.sale.findFirst({
        orderBy: { invoiceNumber: 'desc' },
        select: { invoiceNumber: true },
      })
      const invoiceNumber = (lastSale?.invoiceNumber ?? 0) + 1

      const sale = await tx.sale.create({
        data: {
          invoiceNumber,
          subtotal,
          tax,
          total,
          paymentMethod: data.paymentMethod,
          userId: session.id,
          status: 'COMPLETADA',
          items: {
            create: lineItems.map((li) => ({
              productId: li.productId,
              productName: li.productName,
              quantity: li.quantity,
              unitPrice: li.unitPrice,
              lineTotal: li.lineTotal,
            })),
          },
        },
        include: { items: true },
      })

      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        })
      }

      const register = await tx.cashRegister.findFirst()
      if (register) {
        await tx.cashRegister.update({
          where: { id: register.id },
          data: { balance: { increment: total } },
        })
      } else {
        await tx.cashRegister.create({ data: { balance: total } })
      }

      await tx.cashMovement.create({
        data: {
          type: 'VENTA',
          amount: total,
          description: `Venta ${invoiceNumber}`,
          saleId: sale.id,
          userId: session.id,
        },
      })

      return sale
    })

    revalidatePath('/dashboard')
    revalidatePath('/dashboard/ventas')
    revalidatePath('/dashboard/caja')
    revalidatePath('/dashboard/tpv')
    revalidatePath('/dashboard/productos')

    return { success: true, saleId: result.id, invoiceNumber: result.invoiceNumber }
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Error al procesar la venta' }
  }
}

export async function voidSale(saleId: string) {
  await requirePermission('sales.void')

  try {
    await prisma.$transaction(async (tx) => {
      const sale = await tx.sale.findUnique({
        where: { id: saleId },
        include: { items: true },
      })

      if (!sale) throw new Error('Venta no encontrada')
      if (sale.status === 'ANULADA') throw new Error('La venta ya está anulada')

      await tx.sale.update({
        where: { id: saleId },
        data: { status: 'ANULADA' },
      })

      for (const item of sale.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        })
      }

      const register = await tx.cashRegister.findFirst()
      if (register) {
        await tx.cashRegister.update({
          where: { id: register.id },
          data: { balance: { decrement: sale.total } },
        })
      }

      await tx.cashMovement.create({
        data: {
          type: 'ANULACION',
          amount: -sale.total,
          description: `Anulación factura ${sale.invoiceNumber}`,
          saleId: sale.id,
        },
      })
    })

    revalidatePath('/dashboard')
    revalidatePath('/dashboard/ventas')
    revalidatePath('/dashboard/caja')
    revalidatePath('/dashboard/productos')

    return { success: true }
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Error al anular la venta' }
  }
}

export async function adjustCash(amount: number, description: string) {
  await requirePermission('cash.adjust')

  if (!description.trim()) {
    return { error: 'La descripción es obligatoria' }
  }

  const register = await getCashRegister()

  await prisma.$transaction([
    prisma.cashRegister.update({
      where: { id: register.id },
      data: { balance: { increment: amount } },
    }),
    prisma.cashMovement.create({
      data: {
        type: 'AJUSTE',
        amount,
        description: description.trim(),
      },
    }),
  ])

  revalidatePath('/dashboard/caja')
  revalidatePath('/dashboard')

  return { success: true }
}

export async function saveProduct(formData: FormData) {
  await requirePermission('products.manage')

  const id = formData.get('id') as string | null
  const name = (formData.get('name') as string)?.trim()
  const price = parseFloat(formData.get('price') as string)
  const stock = parseInt(formData.get('stock') as string, 10)
  const category = (formData.get('category') as string)?.trim()
  const barcode = (formData.get('barcode') as string)?.trim()
  const active = formData.get('active') === 'true'

  if (!name || !category || !barcode || isNaN(price) || isNaN(stock)) {
    return { error: 'Completa todos los campos correctamente' }
  }

  try {
    if (id) {
      await prisma.product.update({
        where: { id },
        data: { name, price, stock, category, barcode, active },
      })
    } else {
      await prisma.product.create({
        data: { name, price, stock, category, barcode, active },
      })
    }
    revalidatePath('/dashboard/productos')
    revalidatePath('/dashboard/tpv')
    return { success: true }
  } catch {
    return { error: 'Error al guardar. Verifica que el código de barras sea único.' }
  }
}

export async function deleteProduct(id: string) {
  await requirePermission('products.manage')
  await prisma.product.update({ where: { id }, data: { active: false } })
  revalidatePath('/dashboard/productos')
  revalidatePath('/dashboard/tpv')
  return { success: true }
}

export async function saveUser(formData: FormData) {
  const session = await requirePermission('users.manage')

  const id = formData.get('id') as string | null
  const name = (formData.get('name') as string)?.trim()
  const email = (formData.get('email') as string)?.trim()
  const password = formData.get('password') as string
  const role = formData.get('role') as string
  const active = formData.get('active') === 'true'

  if (!name || !email || !role) {
    return { error: 'Nombre, correo y rol son obligatorios' }
  }

  if (role === 'SUPERADMIN' && session.role !== 'SUPERADMIN') {
    return { error: 'No tienes permiso para crear superadministradores' }
  }

  if (!id && !password) {
    return { error: 'La contraseña es obligatoria para usuarios nuevos' }
  }

  try {
    if (id) {
      const existing = await prisma.user.findUnique({ where: { id } })
      if (existing?.role === 'SUPERADMIN' && session.role !== 'SUPERADMIN') {
        return { error: 'No puedes editar superadministradores' }
      }
      await prisma.user.update({
        where: { id },
        data: {
          name,
          email,
          role,
          active,
          ...(password ? { password } : {}),
        },
      })
    } else {
      await prisma.user.create({
        data: { name, email, password, role, active },
      })
    }
    revalidatePath('/dashboard/usuarios')
    return { success: true }
  } catch {
    return { error: 'Error al guardar. El correo podría estar en uso.' }
  }
}

export async function deleteUser(id: string) {
  const session = await requirePermission('users.manage')
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) return { error: 'Usuario no encontrado' }
  if (user.role === 'SUPERADMIN' && session.role !== 'SUPERADMIN') {
    return { error: 'No puedes desactivar superadministradores' }
  }
  if (user.id === session.id) {
    return { error: 'No puedes desactivar tu propia cuenta' }
  }
  await prisma.user.update({ where: { id }, data: { active: false } })
  revalidatePath('/dashboard/usuarios')
  return { success: true }
}

export async function markMessageRead(id: string) {
  await requirePermission('messages.view')
  await prisma.contactMessage.update({ where: { id }, data: { read: true } })
  revalidatePath('/dashboard/mensajes')
  return { success: true }
}

export async function searchProducts(query: string) {
  await requireSession()
  const q = query.trim()
  if (!q) return []

  return prisma.product.findMany({
    where: {
      active: true,
      OR: [
        { name: { contains: q } },
        { barcode: { contains: q } },
        { category: { contains: q } },
      ],
    },
    take: 20,
    orderBy: { name: 'asc' },
  })
}
