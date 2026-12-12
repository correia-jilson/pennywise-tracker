'use client'

import { useState } from 'react'
import { ArrowLeft, Plus } from 'lucide-react'
import { Category } from '@/types'
import Modal from './Modal'
import CategoryIcon, { ICON_NAMES, CATEGORY_ICONS } from './CategoryIcon'
import { formatCurrency } from '@/lib/utils'

interface CategoryManagerProps {
  categories: Category[]
  totals: Record<string, { total: number; count: number }>
  onAddCategory: (
    category: Pick<Category, 'name' | 'color' | 'icon'>
  ) => Promise<void>
  onClose: () => void
}

const COLORS = [
  '#EF4444',
  '#F97316',
  '#F59E0B',
  '#84CC16',
  '#10B981',
  '#06B6D4',
  '#3B82F6',
  '#6366F1',
  '#8B5CF6',
  '#A855F7',
  '#EC4899',
  '#64748B',
]

export default function CategoryManager({
  categories,
  totals,
  onAddCategory,
  onClose,
}: CategoryManagerProps) {
  const [showForm, setShowForm] = useState(categories.length === 0)
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[4])
  const [icon, setIcon] = useState('DollarSign')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const reset = () => {
    setName('')
    setColor(COLORS[4])
    setIcon('DollarSign')
    setError(null)
    setShowForm(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || isSubmitting) return
    if (categories.some(c => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('You already have a category with this name.')
      return
    }
    setIsSubmitting(true)
    try {
      await onAddCategory({ name: trimmed, color, icon })
      reset()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not create category.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      title={showForm ? 'New category' : 'Categories'}
      description={
        showForm
          ? 'Pick a name, color and icon.'
          : `${categories.length} categories`
      }
      onClose={onClose}
      locked={isSubmitting}
    >
      {!showForm ? (
        <div className="space-y-2">
          {categories.map(c => {
            const t = totals[c.id]
            return (
              <div
                key={c.id}
                className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"
              >
                <CategoryIcon icon={c.icon} color={c.color} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">
                    {c.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t?.count ?? 0} {t?.count === 1 ? 'expense' : 'expenses'}
                  </p>
                </div>
                <span className="tabular text-sm font-medium text-slate-700">
                  {formatCurrency(t?.total ?? 0)}
                </span>
              </div>
            )
          })}
          <button
            onClick={() => setShowForm(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 p-3.5 text-sm font-medium text-slate-500 transition-colors hover:border-emerald-400 hover:text-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Add category
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
            <CategoryIcon icon={icon} color={color} size="lg" />
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Preview
              </p>
              <p className="truncate font-semibold text-slate-900">
                {name.trim() || 'Category name'}
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="cat-name" className="label">
              Name
            </label>
            <input
              id="cat-name"
              type="text"
              required
              maxLength={50}
              autoFocus
              disabled={isSubmitting}
              value={name}
              onChange={e => {
                setName(e.target.value)
                setError(null)
              }}
              placeholder="e.g. Groceries"
              className="input"
            />
            {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
          </div>

          <div>
            <span className="label">Color</span>
            <div className="flex flex-wrap gap-2">
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Color ${c}`}
                  aria-pressed={color === c}
                  className={`h-8 w-8 rounded-full transition-transform hover:scale-110 ${
                    color === c ? 'ring-2 ring-slate-900 ring-offset-2' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <span className="label">Icon</span>
            <div className="grid grid-cols-5 gap-2">
              {ICON_NAMES.map(n => {
                const Icon = CATEGORY_ICONS[n]
                const active = icon === n
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setIcon(n)}
                    aria-label={n}
                    aria-pressed={active}
                    className={`flex h-11 items-center justify-center rounded-xl border transition-colors ${
                      active
                        ? 'border-transparent'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: `${color}1a`,
                            color,
                            borderColor: color,
                          }
                        : undefined
                    }
                  >
                    <Icon className="h-5 w-5" />
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            {categories.length > 0 && (
              <button
                type="button"
                onClick={reset}
                disabled={isSubmitting}
                className="btn-secondary flex-1"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            )}
            <button
              type="submit"
              disabled={!name.trim() || isSubmitting}
              className="btn-primary flex-1"
            >
              {isSubmitting && <span className="spinner" />}
              {isSubmitting ? 'Creating…' : 'Create category'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
