'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  RefreshCw,
  Search,
  Tags,
  Wallet,
  X,
} from 'lucide-react'
import ExpenseForm from '@/components/ExpenseForm'
import ExpenseList from '@/components/ExpenseList'
import ExpenseChart from '@/components/ExpenseChart'
import CategoryManager from '@/components/CategoryManager'
import CategoryBreakdown from '@/components/CategoryBreakdown'
import CategoryIcon from '@/components/CategoryIcon'
import { Expense, Category } from '@/types'
import { dayKey, formatCurrency, localKey } from '@/lib/utils'
import { buildDemoData } from '@/lib/demo'

const PAGE_SIZE = 15

export default function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [showCategoryManager, setShowCategoryManager] = useState(false)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [demoMode, setDemoMode] = useState(false)
  const [toast, setToast] = useState<{
    kind: 'error' | 'success'
    text: string
  } | null>(null)
  const [query, setQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState<string | null>(null)
  const [visible, setVisible] = useState(PAGE_SIZE)

  const userId = 'demo-user' // In a real app, this would come from authentication

  const notify = useCallback(
    (kind: 'error' | 'success', text: string) => setToast({ kind, text }),
    []
  )

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const fetchData = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true)
    try {
      const [catRes, expRes] = await Promise.all([
        fetch(`/api/categories?userId=${userId}`),
        fetch(`/api/expenses?userId=${userId}`),
      ])
      if (!catRes.ok || !expRes.ok) throw new Error('Failed to fetch data')
      const [cats, exps] = await Promise.all([catRes.json(), expRes.json()])
      setCategories(cats)
      setExpenses(exps)
      setDemoMode(false)
    } catch (error) {
      console.error('Error fetching data:', error)
      const demo = buildDemoData()
      setCategories(demo.categories)
      setExpenses(demo.expenses)
      setDemoMode(true)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // ---------- Derived stats ----------
  const stats = useMemo(() => {
    const now = new Date()
    const monthStart = localKey(new Date(now.getFullYear(), now.getMonth(), 1))
    const today = localKey(now)
    const prevStart = localKey(
      new Date(now.getFullYear(), now.getMonth() - 1, 1)
    )
    // Same point in last month, for a fair month-to-date comparison.
    const prevSameDay = localKey(
      new Date(now.getFullYear(), now.getMonth() - 1, now.getDate())
    )

    let month = 0
    let prevMonthToDate = 0
    let total = 0
    const byCat: Record<string, { total: number; count: number }> = {}
    const monthByCat: Record<string, number> = {}

    for (const e of expenses) {
      const k = dayKey(e.date)
      total += e.amount
      byCat[e.categoryId] ??= { total: 0, count: 0 }
      byCat[e.categoryId].total += e.amount
      byCat[e.categoryId].count += 1
      if (k >= monthStart && k <= today) {
        month += e.amount
        monthByCat[e.categoryId] = (monthByCat[e.categoryId] ?? 0) + e.amount
      } else if (k >= prevStart && k <= prevSameDay) {
        prevMonthToDate += e.amount
      }
    }

    const change =
      prevMonthToDate > 0
        ? ((month - prevMonthToDate) / prevMonthToDate) * 100
        : null
    const dailyAvg = month / now.getDate()
    const topId = Object.entries(monthByCat).sort((a, b) => b[1] - a[1])[0]?.[0]
    const top = categories.find(c => c.id === topId)

    return {
      month,
      change,
      dailyAvg,
      total,
      top,
      topAmount: topId ? monthByCat[topId] : 0,
      byCat,
      monthRows: categories.map(c => ({ ...c, total: monthByCat[c.id] ?? 0 })),
      monthLabel: now.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    }
  }, [expenses, categories])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return expenses.filter(
      e =>
        (!filterCategory || e.categoryId === filterCategory) &&
        (!q ||
          e.description.toLowerCase().includes(q) ||
          e.category.name.toLowerCase().includes(q))
    )
  }, [expenses, query, filterCategory])

  useEffect(() => setVisible(PAGE_SIZE), [query, filterCategory])

  // ---------- Mutations ----------
  const addExpense = async (
    data: Omit<Expense, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => {
    if (demoMode) {
      const now = new Date()
      setExpenses(prev => [
        {
          ...data,
          id: `local-${Date.now()}`,
          userId,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ])
      notify('success', 'Expense added (demo only — not saved)')
      return
    }
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, userId }),
      })
      if (!res.ok) throw new Error('Failed to add expense')
      const created = await res.json()
      setExpenses(prev => [created, ...prev])
      notify('success', 'Expense added')
    } catch (error) {
      console.error('Error adding expense:', error)
      notify('error', 'Could not add expense. Please try again.')
      throw error
    }
  }

  const deleteExpense = async (id: string) => {
    if (demoMode) {
      setExpenses(prev => prev.filter(e => e.id !== id))
      return
    }
    try {
      const res = await fetch(`/api/expenses?id=${id}&userId=${userId}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to delete expense')
      setExpenses(prev => prev.filter(e => e.id !== id))
      notify('success', 'Expense deleted')
    } catch (error) {
      console.error('Error deleting expense:', error)
      notify('error', 'Could not delete expense. Please try again.')
    }
  }

  const addCategory = async (
    data: Pick<Category, 'name' | 'color' | 'icon'>
  ) => {
    if (demoMode) {
      const now = new Date()
      setCategories(prev => [
        ...prev,
        {
          ...data,
          id: `local-${Date.now()}`,
          userId,
          createdAt: now,
          updatedAt: now,
        },
      ])
      return
    }
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, userId }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Failed to add category')
    }
    const created = await res.json()
    setCategories(prev =>
      [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
    )
    notify('success', `Category "${created.name}" created`)
  }

  if (loading) return <DashboardSkeleton />

  const ChangeIcon =
    stats.change !== null && stats.change > 0 ? ArrowUpRight : ArrowDownRight

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl"
            aria-label="PennyWise home"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
              <Wallet className="h-[18px] w-[18px]" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              PennyWise
            </span>
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => fetchData(true)}
              className="btn-ghost"
              aria-label="Refresh data"
              title="Refresh"
              disabled={refreshing}
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
              />
            </button>
            <button
              onClick={() => setShowCategoryManager(true)}
              className="btn-secondary px-3 sm:px-4"
            >
              <Tags className="h-4 w-4" />
              <span className="hidden sm:inline">Categories</span>
            </button>
            <button
              onClick={() => setShowExpenseForm(true)}
              className="btn-primary hidden sm:inline-flex"
            >
              <Plus className="h-4 w-4" />
              Add expense
            </button>
          </div>
        </div>
      </header>

      {demoMode && (
        <div className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 text-sm text-amber-800 sm:px-6">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              Database not reachable — showing sample data. Changes won&apos;t
              be saved.
            </span>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <p className="text-sm text-slate-500">{stats.monthLabel}</p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Overview
          </h1>
        </div>

        {/* Stats */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="card col-span-2 bg-slate-900 p-5 text-white lg:col-span-1">
            <p className="text-sm font-medium text-slate-400">
              Spent this month
            </p>
            <p className="tabular mt-2 text-3xl font-semibold tracking-tight">
              {formatCurrency(stats.month)}
            </p>
            {stats.change !== null ? (
              <p
                className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                  stats.change > 0
                    ? 'bg-red-500/15 text-red-300'
                    : 'bg-emerald-500/15 text-emerald-300'
                }`}
              >
                <ChangeIcon className="h-3.5 w-3.5" />
                {Math.abs(stats.change).toFixed(0)}% vs last month
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-400">
                No data for last month
              </p>
            )}
          </div>

          <StatCard
            label="Daily average"
            value={formatCurrency(stats.dailyAvg)}
            hint="this month"
          />

          <div className="card p-5">
            <p className="text-sm font-medium text-slate-500">Top category</p>
            {stats.top ? (
              <div className="mt-2 flex items-center gap-2.5">
                <CategoryIcon
                  icon={stats.top.icon}
                  color={stats.top.color}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {stats.top.name}
                  </p>
                  <p className="tabular text-xs text-slate-500">
                    {formatCurrency(stats.topAmount)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-lg font-semibold text-slate-300">—</p>
            )}
          </div>

          <StatCard
            className="col-span-2 lg:col-span-1"
            label="All time"
            value={formatCurrency(stats.total)}
            hint={`${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}`}
          />
        </section>

        {/* Charts */}
        <section
          id="trends"
          className="scroll-mt-24 grid grid-cols-1 gap-4 lg:grid-cols-3"
        >
          <div className="card flex flex-col p-5 sm:p-6 lg:col-span-2">
            <ExpenseChart expenses={expenses} />
          </div>
          <div id="categories" className="card scroll-mt-24 p-5 sm:p-6">
            <CategoryBreakdown
              rows={stats.monthRows}
              periodLabel={stats.monthLabel}
            />
          </div>
        </section>

        {/* Transactions */}
        <section id="transactions" className="card scroll-mt-24">
          <div className="space-y-4 border-b border-slate-100 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900">
                Transactions
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search expenses"
                  className="input pl-9"
                  aria-label="Search expenses"
                />
              </div>
            </div>
            {categories.length > 0 && (
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                <FilterChip
                  active={!filterCategory}
                  onClick={() => setFilterCategory(null)}
                >
                  All
                </FilterChip>
                {categories.map(c => (
                  <FilterChip
                    key={c.id}
                    active={filterCategory === c.id}
                    onClick={() =>
                      setFilterCategory(filterCategory === c.id ? null : c.id)
                    }
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    {c.name}
                  </FilterChip>
                ))}
              </div>
            )}
          </div>
          <div className="p-5 sm:p-6">
            <ExpenseList
              expenses={filtered.slice(0, visible)}
              onDelete={deleteExpense}
              {...(expenses.length > 0 && {
                emptyTitle: 'No matching expenses',
                emptyHint: 'Try a different search or category.',
              })}
            />
            {filtered.length > visible && (
              <div className="mt-6 text-center">
                <button
                  onClick={() => setVisible(v => v + PAGE_SIZE)}
                  className="btn-secondary"
                >
                  Show more ({filtered.length - visible} remaining)
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Floating add button on mobile */}
      <button
        onClick={() => setShowExpenseForm(true)}
        className="fixed bottom-5 right-5 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-xl transition-transform active:scale-95 sm:hidden"
        aria-label="Add expense"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Toast */}
      {toast && (
        <div
          className="fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 sm:bottom-6"
          role="status"
        >
          <div
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg animate-slide-up ${
              toast.kind === 'error'
                ? 'bg-red-600 text-white'
                : 'bg-slate-900 text-white'
            }`}
          >
            {toast.text}
            <button
              onClick={() => setToast(null)}
              aria-label="Dismiss"
              className="opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {showExpenseForm && (
        <ExpenseForm
          categories={categories}
          onSubmit={addExpense}
          onClose={() => setShowExpenseForm(false)}
          onManageCategories={() => {
            setShowExpenseForm(false)
            setShowCategoryManager(true)
          }}
        />
      )}

      {showCategoryManager && (
        <CategoryManager
          categories={categories}
          totals={stats.byCat}
          onAddCategory={addCategory}
          onClose={() => setShowCategoryManager(false)}
        />
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  hint,
  className = '',
}: {
  label: string
  value: string
  hint?: string
  className?: string
}) {
  return (
    <div className={`card p-5 ${className}`}>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="tabular mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? 'border-slate-900 bg-slate-900 text-white'
          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
      }`}
    >
      {children}
    </button>
  )
}

function DashboardSkeleton() {
  const block = 'animate-pulse rounded-2xl bg-slate-200/60'
  return (
    <div className="min-h-screen">
      <div className="h-[61px] border-b border-slate-200/70 bg-white" />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className={`${block} h-12 w-48`} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className={`${block} h-28`} />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className={`${block} h-80 lg:col-span-2`} />
          <div className={`${block} h-80`} />
        </div>
        <div className={`${block} h-96`} />
      </main>
    </div>
  )
}
