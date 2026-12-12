'use client'

import { useState } from 'react'
import { Tag } from 'lucide-react'
import { Category, Expense } from '@/types'
import Modal from './Modal'
import CategoryIcon from './CategoryIcon'

interface ExpenseFormProps {
  categories: Category[]
  onSubmit: (
    expense: Omit<Expense, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>
  onClose: () => void
  onManageCategories: () => void
}

function todayLocal() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().split('T')[0]
}

export default function ExpenseForm({
  categories,
  onSubmit,
  onClose,
  onManageCategories,
}: ExpenseFormProps) {
  const today = todayLocal()
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(today)
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (categories.length === 0) {
    return (
      <Modal title="Add a category first" onClose={onClose}>
        <div className="py-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Tag className="h-6 w-6" />
          </div>
          <p className="mx-auto mb-6 max-w-xs text-sm text-slate-500">
            Expenses are grouped by category. Create at least one to start
            tracking.
          </p>
          <button onClick={onManageCategories} className="btn-primary">
            Create a category
          </button>
        </div>
      </Modal>
    )
  }

  const parsedAmount = parseFloat(amount)
  const valid = parsedAmount > 0 && description.trim() && categoryId && date

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!valid || isSubmitting) return
    const selected = categories.find(c => c.id === categoryId)
    if (!selected) return

    setIsSubmitting(true)
    try {
      await onSubmit({
        amount: Math.round(parsedAmount * 100) / 100,
        description: description.trim(),
        date,
        categoryId: selected.id,
        category: {
          id: selected.id,
          name: selected.name,
          color: selected.color,
          icon: selected.icon,
        },
      })
      onClose()
    } catch {
      // Parent surfaces the error; keep the form open so input isn't lost.
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      title="New expense"
      description="Record what you spent."
      onClose={onClose}
      locked={isSubmitting}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-2xl bg-slate-50 px-5 py-6 text-center">
          <label
            htmlFor="amount"
            className="text-xs font-medium uppercase tracking-wider text-slate-500"
          >
            Amount
          </label>
          <div className="mt-1 flex items-center justify-center text-slate-900">
            <span className="mr-1 text-3xl font-semibold text-slate-400">
              $
            </span>
            <input
              id="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              max="999999.99"
              required
              autoFocus
              disabled={isSubmitting}
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
              style={{ width: `${Math.max(amount.length, 4) + 0.5}ch` }}
              className="tabular max-w-[12ch] border-0 bg-transparent p-0 text-center text-4xl font-semibold tracking-tight placeholder:text-slate-300 focus:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="label">
            Description
          </label>
          <input
            id="description"
            type="text"
            required
            maxLength={200}
            disabled={isSubmitting}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="e.g. Groceries at the market"
            className="input"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="label mb-0">Category</span>
            <button
              type="button"
              onClick={onManageCategories}
              className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
            >
              Manage
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {categories.map(c => {
              const active = c.id === categoryId
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setCategoryId(c.id)}
                  aria-pressed={active}
                  className={`flex items-center gap-2 rounded-xl border p-2 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <CategoryIcon
                    icon={c.icon}
                    color={active ? '#ffffff' : c.color}
                    size="sm"
                  />
                  <span className="truncate">{c.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label htmlFor="date" className="label">
            Date
          </label>
          <input
            id="date"
            type="date"
            required
            max={today}
            disabled={isSubmitting}
            value={date}
            onChange={e => setDate(e.target.value)}
            className="input"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!valid || isSubmitting}
            className="btn-primary flex-1"
          >
            {isSubmitting && <span className="spinner" />}
            {isSubmitting ? 'Saving…' : 'Add expense'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
