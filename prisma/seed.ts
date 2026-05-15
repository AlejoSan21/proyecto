import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.storeConfig.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      name: 'MiBarrio Supermercado',
      address: 'Calle 45 #12-34, Bogotá, Colombia',
      phone: '+57 (300) 123-4567',
      nit: '900.123.456-7',
    },
  })

  const users = [
    {
      email: 'admin@supermercado.com',
      name: 'Super Admin',
      password: 'admin',
      role: 'SUPERADMIN',
    },
    {
      email: 'gerente@mibarrio.com',
      name: 'Gerente Tienda',
      password: 'admin123',
      role: 'ADMIN',
    },
    {
      email: 'cajero@mibarrio.com',
      name: 'Cajero Principal',
      password: 'cajero123',
      role: 'EMPLEADO',
    },
  ]

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, password: user.password, role: user.role, active: true },
      create: user,
    })
  }

  const existingRegister = await prisma.cashRegister.findFirst()
  if (!existingRegister) {
    await prisma.cashRegister.create({ data: { balance: 500000 } })
    await prisma.cashMovement.create({
      data: {
        type: 'APERTURA',
        amount: 500000,
        description: 'Saldo inicial de caja',
      },
    })
  }

  const products = [
    { name: 'Leche Deslactosada 1L', price: 3500, stock: 50, category: 'Lácteos', barcode: '7701001' },
    { name: 'Pan Tajado Blanco', price: 2500, stock: 30, category: 'Panadería', barcode: '7701002' },
    { name: 'Huevos Tipo A x30', price: 15000, stock: 20, category: 'Despensa', barcode: '7701003' },
    { name: 'Arroz Diana 500g', price: 2000, stock: 100, category: 'Despensa', barcode: '7701004' },
    { name: 'Aceite Girasol 1L', price: 8500, stock: 40, category: 'Despensa', barcode: '7701005' },
    { name: 'Café Molido 250g', price: 6800, stock: 35, category: 'Despensa', barcode: '7701006' },
    { name: 'Azúcar Blanca 1kg', price: 3200, stock: 60, category: 'Despensa', barcode: '7701007' },
    { name: 'Gaseosa 1.5L', price: 4500, stock: 48, category: 'Bebidas', barcode: '7701008' },
    { name: 'Detergente 1kg', price: 12000, stock: 25, category: 'Aseo', barcode: '7701009' },
    { name: 'Queso Campesino 500g', price: 9800, stock: 18, category: 'Lácteos', barcode: '7701010' },
  ]

  for (const prod of products) {
    await prisma.product.upsert({
      where: { barcode: prod.barcode },
      update: prod,
      create: prod,
    })
  }

  console.log('Seed ejecutado correctamente.')
  console.log('Usuarios:')
  console.log('  SUPERADMIN → admin@supermercado.com / admin')
  console.log('  ADMIN      → gerente@mibarrio.com / admin123')
  console.log('  EMPLEADO   → cajero@mibarrio.com / cajero123')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
