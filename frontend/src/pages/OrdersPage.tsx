import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Input } from '@/components/ui/input.tsx'
import { BotanicalDecoration } from '@/components/brand/BotanicalDecoration.tsx'
import { OrderDialog, type OrderDetail } from '@/components/orders/OrderDialog.tsx'
import { Button } from '@/components/ui/button.tsx'
import { statusLabel, useShift } from '@/contexts/ShiftContext.tsx'
import { useStock } from '@/contexts/StockContext.tsx'
import { cafe, type CafeOrder } from '@/data/cafeDataset.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr, formatNumber } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

const windows = [7, 30, 90] as const

export function OrdersPage() {
  useDocumentTitle('Orders')
  const [days, setDays] = useState<(typeof windows)[number]>(30)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<OrderDetail | null>(null)
  const { tickets, cancel, complete } = useShift()
  const { deductSettledTicket } = useStock()
  const live = tickets.filter((ticket) => ticket.status !== 'completed')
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
      {live.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-medium">Open tickets</h2>
          {live.map((ticket) => (
            <div key={ticket.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-cream px-3 py-2 text-sm shadow-sm">
              <button type="button" className="text-left" onClick={() => setSelected(fromTicket(ticket))}>{ticket.id} · {statusLabel(ticket.status)} · {ticket.service}</button>
              <span className="flex items-center gap-2">
                <span className="tabular-nums">{formatInr(ticket.total)}</span>
                {ticket.status !== 'cancelled' ? <Button type="button" size="sm" onClick={() => cancel(ticket.id)}>Cancel</Button> : null}
              </span>
            </div>
          ))}
        </section>
      ) : null}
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
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-sm text-muted">
                  <BotanicalDecoration variant="empty" />
                  <p className="mt-2">No orders match this search.</p>
                </td>
              </tr>
            ) : null}
            {rows.map((order) => (
              <tr key={order.id} className="cursor-pointer border-t border-line hover:bg-canvas" onClick={() => setSelected(fromOrder(order))}>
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
      {selected ? (
        <OrderDialog
          order={selected}
          onClose={() => setSelected(null)}
          onCancel={selected.live ? () => { cancel(selected.id); setSelected(null) } : undefined}
          onSettle={selected.live && selected.ticket ? () => { deductSettledTicket(selected.ticket!); complete(selected.id); setSelected(null) } : undefined}
        />
      ) : null}
    </div>
  )
}

function fromOrder(order: CafeOrder): OrderDetail {
  return {
    id: order.id,
    at: order.at,
    service: order.service,
    tableId: null,
    payment: order.payment,
    status: 'Completed',
    lines: order.lines.map((line) => ({ name: line.name, qty: line.quantity, amount: line.lineTotal })),
    subtotal: order.subtotal,
    discount: order.discount,
    tax: order.tax,
    total: order.total,
    live: false,
  }
}

function fromTicket(ticket: ReturnType<typeof useShift>['tickets'][number]): OrderDetail {
  return {
    id: ticket.id,
    at: ticket.at,
    service: ticket.service,
    tableId: ticket.tableId,
    payment: ticket.payment,
    status: statusLabel(ticket.status),
    lines: ticket.lines.map((line) => ({ name: line.name, qty: line.qty, amount: line.amount })),
    subtotal: ticket.subtotal,
    discount: ticket.discount,
    tax: ticket.cgst + ticket.sgst,
    total: ticket.total,
    live: ticket.status !== 'completed' && ticket.status !== 'cancelled',
    ticket,
  }
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-lg border border-line bg-cream px-3.5 py-3">
      <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-2 text-xl font-medium tabular-nums">{value}</p>
    </article>
  )
}
