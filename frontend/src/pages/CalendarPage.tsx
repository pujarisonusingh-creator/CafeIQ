import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Button } from '@/components/ui/button.tsx'
import { cafe, type CafeOrder } from '@/data/cafeDataset.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr, formatNumber } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

export function CalendarPage() {
  useDocumentTitle('Calendar')
  const [cursor, setCursor] = useState(() => {
    const [year, month] = cafe.dateMax.split('-').map(Number)
    return new Date(year, month - 1, 1)
  })
  const [selected, setSelected] = useState(cafe.dateMax)
  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`
  const byDate = useMemo(() => {
    const map = new Map<string, CafeOrder[]>()
    for (const order of cafe.completed) {
      const list = map.get(order.date) ?? []
      list.push(order)
      map.set(order.date, list)
    }
    return map
  }, [])
  const first = new Date(year, month, 1)
  const startPad = first.getDay()
  const days = new Date(year, month + 1, 0).getDate()
  const cells = [...Array(startPad).fill(null), ...Array.from({ length: days }, (_, index) => index + 1)]
  const dayOrders = byDate.get(selected) ?? []
  const dayRevenue = dayOrders.reduce((sum, order) => sum + order.total, 0)
  const peak = dayOrders.reduce((best, order) => (order.hour > best ? order.hour : best), 0)

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Calendar"
        description="Each day is the sum of completed orders in the sample."
        actions={
          <div className="flex items-center gap-2">
            <Button type="button" onClick={() => setCursor(new Date(year, month - 1, 1))}>Previous</Button>
            <p className="min-w-28 text-center text-sm">{cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
            <Button type="button" onClick={() => setCursor(new Date(year, month + 1, 1))}>Next</Button>
          </div>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-xl border border-line bg-cream p-3">
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] uppercase tracking-[0.12em] text-muted">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <p key={day} className="py-1">{day}</p>)}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((day, index) => {
              if (!day) return <div key={`empty-${index}`} />
              const iso = `${monthKey}-${String(day).padStart(2, '0')}`
              const orders = byDate.get(iso) ?? []
              const revenue = orders.reduce((sum, order) => sum + order.total, 0)
              return (
                <button key={iso} type="button" onClick={() => setSelected(iso)} className={cn('min-h-16 rounded-lg border px-1.5 py-1 text-left', selected === iso ? 'border-ink bg-ink text-cream' : 'border-line hover:border-clay')}>
                  <span className="text-xs">{day}</span>
                  {orders.length > 0 ? <span className="mt-1 block text-[11px] tabular-nums">{formatNumber(orders.length)} · {formatInr(revenue)}</span> : null}
                </button>
              )
            })}
          </div>
        </div>
        <aside className="rounded-xl border border-line bg-cream p-4">
          <h2 className="font-medium">{selected}</h2>
          <p className="mt-2 text-sm tabular-nums">{formatNumber(dayOrders.length)} orders · {formatInr(dayRevenue)}</p>
          {dayOrders.length > 0 ? <p className="mt-1 text-xs text-muted">Latest hour with a sale: {peak}:00</p> : <p className="mt-1 text-xs text-muted">No completed orders.</p>}
          <ul className="mt-4 max-h-80 space-y-2 overflow-y-auto text-sm">
            {dayOrders.slice(0, 12).map((order) => (
              <li key={order.id} className="flex justify-between gap-3 border-t border-line pt-2">
                <span>{order.id}<span className="block text-xs text-muted">{order.service} · {order.payment}</span></span>
                <span className="tabular-nums">{formatInr(order.total)}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}
