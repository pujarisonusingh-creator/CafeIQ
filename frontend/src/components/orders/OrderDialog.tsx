import { X } from 'lucide-react'
import { TicketSheet } from '@/components/tickets/TicketSheet.tsx'
import { Button } from '@/components/ui/button.tsx'
import type { Ticket } from '@/contexts/ShiftContext.tsx'
import { formatInr } from '@/lib/format.ts'

export type OrderDetail = {
  id: string
  at: string
  service: string
  tableId: string | null
  payment: string
  status: string
  lines: { name: string; qty: number; amount: number; itemId?: string }[]
  subtotal: number
  discount: number
  tax: number
  total: number
  live: boolean
  ticket?: Ticket
}

export function OrderDialog({
  order,
  onClose,
  onCancel,
  onSettle,
}: {
  order: OrderDetail
  onClose: () => void
  onCancel?: () => void
  onSettle?: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" role="presentation" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="order-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-cream p-5 shadow-xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <h2 id="order-title" className="text-lg font-semibold">Order details</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-md p-1 hover:bg-canvas"><X className="size-4" /></button>
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          <Row label="Order" value={order.id} />
          <Row label="When" value={order.at} />
          <Row label="Type" value={order.service} />
          <Row label="Table" value={order.tableId ?? '—'} />
          <Row label="Payment" value={order.payment} />
          <Row label="Status" value={order.status} />
        </dl>
        <h3 className="mt-5 text-sm font-medium">Items</h3>
        <ul className="mt-2 space-y-2 text-sm">
          {order.lines.map((line) => (
            <li key={`${line.name}-${line.qty}`} className="flex justify-between gap-3">
              <span>{line.name} <span className="text-muted">× {line.qty}</span></span>
              <span className="tabular-nums">{formatInr(line.amount)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
          <Row label="Subtotal" value={formatInr(order.subtotal)} />
          <Row label="Discount" value={formatInr(order.discount)} />
          <Row label="Tax" value={formatInr(order.tax)} />
          <Row label="Total" value={formatInr(order.total)} />
        </dl>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          {order.ticket ? <Button type="button" onClick={() => window.print()}>Print</Button> : null}
          {order.live && onCancel ? <Button type="button" onClick={onCancel}>Cancel order</Button> : null}
          {order.live && onSettle ? <Button type="button" variant="primary" onClick={onSettle}>Settle bill</Button> : null}
          {!order.live ? <Button type="button" variant="primary" onClick={onClose}>Close</Button> : null}
        </div>
        {order.ticket ? <div className="absolute -left-[9999px] top-0"><TicketSheet ticket={order.ticket} kind="receipt" /></div> : null}
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  )
}
