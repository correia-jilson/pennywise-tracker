'use client'

import { useEffect, useState } from 'react'
import { Trash2, Receipt } from 'lucide-react'
import { format, isToday, isYesterday } from 'date-fns'
import { Expense } from '@/types'
import CategoryIcon from './CategoryIcon'
import { dayKey, formatCurrency, keyToDate } from '@/lib/utils'

interface ExpenseListProps {
  expenses: Expense[]
  onDelete: (id: string) => Promise<void> | void
  emptyTitle?: string
  emptyHint?: string
}

function dayLabel(key: string) {
  const d = keyToDate(key)
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return format(d, 'EEEE, MMM d')
}

export default function ExpenseList({
  expenses,
  onDelete,
  emptyTitle = 'No expenses yet',
  emptyHint = 'Add your first expense to get started.',
}: ExpenseListProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Cancel a pending confirmation after a few seconds.
  useEffect(() => {
    if (!confirmId) return
    const t = setTimeout(() => setConfirmId(null), 3000)
    return () => clearTimeout(t)
  }, [confirmId])

  if (expenses.length === 0) {
    return (
      <div className="py-14 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <Receipt className="h-5 w-5" />
        </div>
        <p className="font-medium text-slate-700">{emptyTitle}</p>
        <p className="mt-0.5 text-sm text-slate-500">{emptyHint}</p>
      </div>
    )
  }

  const groups: { key: string; items: Expense[]; total: number }[] = []
  for (const e of expenses) {
    const key = dayKey(e.date)
    let g = groups.find(x => x.key === key)
    if (!g) {
      g = { key, items: [], total: 0 }
      groups.push(g)
    }
    g.items.push(e)
    g.total += e.amount
  }
  groups.sort((a, b) => (a.key < b.key ? 1 : -1))

  const handleDelete = async (id: string) => {
    if (confirmId !== id) {
      setConfirmId(id)
      return
    }
    setConfirmId(null)
    setDeletingId(id)
    try {
      await onDelete(id)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {groups.map(g => (
        <section key={g.key}>
          <div className="mb-1 flex items-baseline justify-between px-1">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {dayLabel(g.key)}
            </h4>
            <span className="tabular text-xs font-medium text-slate-400">
              {formatCurrency(g.total)}
            </span>
          </div>
          <ul className="divide-y divide-slate-100">
            {g.items.map(e => {
              const confirming = confirmId === e.id
              return (
                <li
                  key={e.id}
                  className={`group flex items-center gap-3 rounded-xl px-1 py-3 transition-opacity ${
                    deletingId === e.id ? 'opacity-40' : ''
                  }`}
                >
                  <CategoryIcon
                    icon={e.category.icon}
                    color={e.category.color}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">
                      {e.description}
                    </p>
                    <p className="truncate text-sm text-slate-500">
                      {e.category.name}
                    </p>
                  </div>
                  <span className="tabular font-semibold text-slate-900">
                    −{formatCurrency(e.amount)}
                  </span>
                  <button
                    onClick={() => handleDelete(e.id)}
                    disabled={deletingId === e.id}
                    className={`flex h-8 items-center justify-center rounded-lg text-xs font-medium transition-all ${
                      confirming
                        ? 'w-16 bg-red-600 text-white hover:bg-red-700'
                        : 'w-8 text-slate-400 hover:bg-red-50 hover:text-red-600 sm:opacity-0 sm:focus:opacity-100 sm:group-hover:opacity-100'
                    }`}
                    aria-label={
                      confirming ? 'Confirm delete' : `Delete ${e.description}`
                    }
                    title={confirming ? 'Click again to delete' : 'Delete'}
                  >
                    {confirming ? 'Delete' : <Trash2 className="h-4 w-4" />}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
