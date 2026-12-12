import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@pennywise.com' },
    update: {},
    create: {
      id: 'demo-user',
      email: 'demo@pennywise.com',
      name: 'Demo User',
    },
  })

  console.log('👤 Created user:', user.email)

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { id: 'food-category' },
      update: {},
      create: {
        id: 'food-category',
        name: 'Food & Dining',
        color: '#EF4444',
        icon: 'Utensils',
        userId: user.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'transport-category' },
      update: {},
      create: {
        id: 'transport-category',
        name: 'Transportation',
        color: '#3B82F6',
        icon: 'Car',
        userId: user.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'entertainment-category' },
      update: {},
      create: {
        id: 'entertainment-category',
        name: 'Entertainment',
        color: '#8B5CF6',
        icon: 'Music',
        userId: user.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'shopping-category' },
      update: {},
      create: {
        id: 'shopping-category',
        name: 'Shopping',
        color: '#10B981',
        icon: 'ShoppingBag',
        userId: user.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'health-category' },
      update: {},
      create: {
        id: 'health-category',
        name: 'Health & Fitness',
        color: '#F59E0B',
        icon: 'Heart',
        userId: user.id,
      },
    }),
    prisma.category.upsert({
      where: { id: 'bills-category' },
      update: {},
      create: {
        id: 'bills-category',
        name: 'Bills & Utilities',
        color: '#6B7280',
        icon: 'Receipt',
        userId: user.id,
      },
    }),
  ])

  console.log('🏷️ Created categories:', categories.length)

  // Create sample expenses
  // Expenses are calendar days stored at UTC midnight (same as the app's form).
  const now = new Date()
  const daysAgo = (n: number) =>
    new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() - n))
  const expenses = await Promise.all([
    // Today's expenses
    prisma.expense.create({
      data: {
        amount: 12.5,
        description: 'Coffee and pastry',
        date: daysAgo(0),
        categoryId: 'food-category',
        userId: user.id,
      },
    }),
    prisma.expense.create({
      data: {
        amount: 8.0,
        description: 'Bus ticket',
        date: daysAgo(0),
        categoryId: 'transport-category',
        userId: user.id,
      },
    }),

    // Yesterday's expenses
    prisma.expense.create({
      data: {
        amount: 45.99,
        description: 'Grocery shopping',
        date: daysAgo(1),
        categoryId: 'food-category',
        userId: user.id,
      },
    }),
    prisma.expense.create({
      data: {
        amount: 15.0,
        description: 'Movie ticket',
        date: daysAgo(1),
        categoryId: 'entertainment-category',
        userId: user.id,
      },
    }),

    // 2 days ago
    prisma.expense.create({
      data: {
        amount: 89.99,
        description: 'New running shoes',
        date: daysAgo(2),
        categoryId: 'shopping-category',
        userId: user.id,
      },
    }),
    prisma.expense.create({
      data: {
        amount: 25.0,
        description: 'Gym membership',
        date: daysAgo(2),
        categoryId: 'health-category',
        userId: user.id,
      },
    }),

    // 3 days ago
    prisma.expense.create({
      data: {
        amount: 120.0,
        description: 'Electricity bill',
        date: daysAgo(3),
        categoryId: 'bills-category',
        userId: user.id,
      },
    }),
    prisma.expense.create({
      data: {
        amount: 32.5,
        description: 'Lunch with friends',
        date: daysAgo(3),
        categoryId: 'food-category',
        userId: user.id,
      },
    }),

    // Last week
    prisma.expense.create({
      data: {
        amount: 67.89,
        description: 'Online shopping - electronics',
        date: daysAgo(7),
        categoryId: 'shopping-category',
        userId: user.id,
      },
    }),
    prisma.expense.create({
      data: {
        amount: 18.5,
        description: 'Taxi ride',
        date: daysAgo(8),
        categoryId: 'transport-category',
        userId: user.id,
      },
    }),
  ])

  console.log('💰 Created expenses:', expenses.length)

  const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  console.log('💵 Total expense amount:', `$${totalAmount.toFixed(2)}`)

  console.log('✅ Seed completed successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async e => {
    console.error('❌ Seed failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
