import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Input } from '@/components/ui/input.tsx'
import { cafe } from '@/data/cafeDataset.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr, formatNumber } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

const windows = [7, 30, 90] as const

export function OrdersPage() {
  useDocumentTitle('Orders')
  const [days, setDays] = useState<(typeof windows)[number]>(30)
  const [query, setQuery] = useState('')
  const start = cafe.daily[Math.max(0, cafe.daily.length - days)]?.date ?? cafe.dateMin
  const inWindow = cafe.completed.filter((order) => order.date >= start)
  const revenue = inWindow.reduce((sum, order) => sum + order.total, 0)
  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return [...inWindow].reverse().filter((order) => {
      if (!needle) return true
      const items = order.lines.map((line) => line.name).join(' ')
      return `${order.id} ${order.payment} ${order.service} ${items}`.toLowerCase().includes(needle)
    }).slice(0, 40)
  }, [inWindow, query])

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Orders"
        description="Completed orders from orders.csv. The sample has no cancelled rows. Search matches the latest 40 tickets in the window."
        actions={
          <div role="group" aria-label="Date window" className="inline-flex rounded-md border border-line bg-cream p-0.5">
            {windows.map((option) => (
              <button key={option} type="button" aria-pressed={days === option} onClick={() => setDays(option)} className={cn('rounded px-2.5 py-1 text-xs', days === option ? 'bg-espresso text-cream' : 'text-muted')}>
                {option} days
              </button>
            ))}
          </div>
        }
      />
      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Orders" value={formatNumber(inWindow.length)} />
        <Stat label="Collected" value={formatInr(revenue)} />
        <Stat label="Average order" value={formatInr(inWindow.length ? revenue / inWindow.length : 0)} />
      </section>
      <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search id, payment, or item" aria-label="Search orders" />
      <div className="overflow-x-auto rounded-lg border border-line bg-cream">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-[11px] uppercase tracking-[0.12em] text-muted">
            <tr>
              {['Order', 'When', 'Service', 'Payment', 'Items', 'Total'].map((column) => (
                <th key={column} className="px-3 py-2 font-medium">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((order) => (
              <tr key={order.id} className="border-t border-line">
                <td className="px-3 py-2">{order.id}</td>
                <td className="px-3 py-2">{order.at}</td>
                <td className="px-3 py-2">{order.service}</td>
                <td className="px-3 py-2">{order.payment}</td>
                <td className="px-3 py-2">{order.lines.map((line) => `${line.quantity} ${line.name}`).join(', ')}</td>
                <td className="px-3 py-2 tabular-nums">{formatInr(order.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-lg border border-line bg-cream px-3.5 py-3">
      <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-2 text-xl font-medium tabular-nums">{value}</p>
    </article>
  )
}
