'use client'

import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { format } from 'date-fns'
import { BarChart3 } from 'lucide-react'
import { Expense } from '@/types'
import { dayKey, formatCurrency, keyToDate, localKey } from '@/lib/utils'

interface ExpenseChartProps {
  expenses: Expense[]
}

const RANGES = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
] as const

export default function ExpenseChart({ expenses }: ExpenseChartProps) {
  const [days, setDays] = useState<number>(30)

  const { data, total } = useMemo(() => {
    const byDay = new Map<string, number>()
    for (const e of expenses) {
      const k = dayKey(e.date)
      byDay.set(k, (byDay.get(k) ?? 0) + e.amount)
    }
    // Fill every day in the window, including zero-spend days, so the trend is honest.
    const out: { key: string; label: string; amount: number }[] = []
    const now = new Date()
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
      const k = localKey(d)
      out.push({ key: k, label: format(d, 'MMM d'), amount: byDay.get(k) ?? 0 })
    }
    return { data: out, total: out.reduce((s, d) => s + d.amount, 0) }
  }, [expenses, days])

  return (
    <div className="flex h-full flex-col">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="text-sm font-medium text-slate-500">Spending trend</h3>
          <p className="tabular mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            {formatCurrency(total)}
            <span className="ml-2 text-sm font-normal text-slate-400">
              last {days} days
            </span>
          </p>
        </div>
        <div
          className="flex rounded-xl bg-slate-100 p-1"
          role="tablist"
          aria-label="Date range"
        >
          {RANGES.map(r => (
            <button
              key={r.days}
              role="tab"
              aria-selected={days === r.days}
              onClick={() => setDays(r.days)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                days === r.days
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-64 flex-1">
        {total === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 text-center">
            <BarChart3 className="mb-2 h-6 w-6 text-slate-300" />
            <p className="text-sm font-medium text-slate-600">
              No spending in this period
            </p>
            <p className="text-xs text-slate-400">
              Expenses you add will appear here.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 4, right: 4, left: -12, bottom: 0 }}
            >
              <CartesianGrid vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                minTickGap={24}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={56}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                tickFormatter={v =>
                  `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`
                }
              />
              <Tooltip
                cursor={{ fill: '#f1f5f9', radius: 4 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const p = payload[0].payload as (typeof data)[number]
                  return (
                    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg">
                      <p className="text-xs text-slate-500">
                        {format(keyToDate(p.key), 'EEE, MMM d')}
                      </p>
                      <p className="tabular text-sm font-semibold text-slate-900">
                        {formatCurrency(p.amount)}
                      </p>
                    </div>
                  )
                }}
              />
              <Bar
                dataKey="amount"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
                activeBar={{ fill: '#059669' }}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
