import { Category, Expense } from '@/types'
import { localKey } from './utils'

/** Sample data shown when the API/database is unreachable, so the UI is still explorable. */
export function buildDemoData(): {
  categories: Category[]
  expenses: Expense[]
} {
  const now = new Date()
  const cat = (
    id: string,
    name: string,
    color: string,
    icon: string
  ): Category => ({
    id,
    name,
    color,
    icon,
    userId: 'demo-user',
    createdAt: now,
    updatedAt: now,
  })
  const categories = [
    cat('food', 'Food & Dining', '#EF4444', 'Utensils'),
    cat('transport', 'Transport', '#3B82F6', 'Car'),
    cat('fun', 'Entertainment', '#8B5CF6', 'Music'),
    cat('shopping', 'Shopping', '#10B981', 'ShoppingBag'),
    cat('bills', 'Bills', '#F59E0B', 'Receipt'),
    cat('coffee', 'Coffee', '#A855F7', 'Coffee'),
  ]

  const seed: [number, string, string, number][] = [
    [0, 'coffee', 'Flat white', 4.75],
    [0, 'food', 'Lunch with team', 18.4],
    [1, 'transport', 'Metro card top-up', 30],
    [1, 'food', 'Groceries', 62.13],
    [2, 'fun', 'Movie tickets', 24],
    [3, 'coffee', 'Cold brew', 5.25],
    [4, 'shopping', 'Running shoes', 89.99],
    [5, 'bills', 'Phone bill', 45],
    [6, 'food', 'Pizza night', 27.5],
    [8, 'transport', 'Ride share', 14.2],
    [9, 'food', 'Groceries', 48.77],
    [11, 'fun', 'Concert', 65],
    [13, 'bills', 'Internet', 59.99],
    [15, 'coffee', 'Beans 1kg', 22],
    [17, 'shopping', 'Books', 34.5],
    [19, 'food', 'Brunch', 31.2],
    [22, 'transport', 'Fuel', 52.4],
    [25, 'bills', 'Electricity', 74.3],
    [28, 'food', 'Groceries', 71.05],
    [33, 'shopping', 'Jacket', 120],
    [40, 'fun', 'Streaming', 15.99],
  ]

  const expenses: Expense[] = seed.map(
    ([daysAgo, cid, description, amount], i) => {
      const c = categories.find(x => x.id === cid)!
      const d = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - daysAgo
      )
      return {
        id: `demo-${i}`,
        amount,
        description,
        date: localKey(d),
        categoryId: c.id,
        userId: 'demo-user',
        category: { id: c.id, name: c.name, color: c.color, icon: c.icon },
        createdAt: now,
        updatedAt: now,
      }
    }
  )

  return { categories, expenses }
}
