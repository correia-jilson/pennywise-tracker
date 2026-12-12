'use client'

import { PieChart as PieIcon } from 'lucide-react'
import CategoryIcon from './CategoryIcon'
import { formatCurrency } from '@/lib/utils'

export interface BreakdownRow {
  id: string
  name: string
  color: string
  icon?: string
  total: number
}

export default function CategoryBreakdown({
  rows,
  periodLabel,
}: {
  rows: BreakdownRow[]
  periodLabel: string
}) {
  const total = rows.reduce((s, r) => s + r.total, 0)
  const sorted = rows.filter(r => r.total > 0).sort((a, b) => b.total - a.total)

  return (
    <div>
      <h3 className="text-sm font-medium text-slate-500">By category</h3>
      <p className="mb-5 mt-1 text-xs text-slate-400">{periodLabel}</p>

      {sorted.length === 0 ? (
        <div className="flex h-48 flex-col items-center justify-center text-center">
          <PieIcon className="mb-2 h-6 w-6 text-slate-300" />
          <p className="text-sm text-slate-500">
            Nothing spent yet this month.
          </p>
        </div>
      ) : (
        <>
          {/* Stacked share bar */}
          <div className="mb-5 flex h-2.5 overflow-hidden rounded-full bg-slate-100">
            {sorted.map(r => (
              <div
                key={r.id}
                style={{
                  width: `${(r.total / total) * 100}%`,
                  backgroundColor: r.color,
                }}
                title={`${r.name}: ${formatCurrency(r.total)}`}
              />
            ))}
          </div>

          <ul className="space-y-3.5">
            {sorted.slice(0, 6).map(r => {
              const pct = (r.total / total) * 100
              return (
                <li key={r.id} className="flex items-center gap-3">
                  <CategoryIcon icon={r.icon} color={r.color} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-medium text-slate-800">
                        {r.name}
                      </span>
                      <span className="tabular text-sm font-semibold text-slate-900">
                        {formatCurrency(r.total)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: r.color }}
                        />
                      </div>
                      <span className="tabular w-9 text-right text-xs text-slate-400">
                        {pct.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
