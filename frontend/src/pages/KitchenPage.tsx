import { useEffect, useState } from 'react'
import { BotanicalDecoration } from '@/components/brand/BotanicalDecoration.tsx'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { TicketSheet } from '@/components/tickets/TicketSheet.tsx'
import { Button } from '@/components/ui/button.tsx'
import { statusLabel, useShift, type Ticket } from '@/contexts/ShiftContext.tsx'
import { useStock } from '@/contexts/StockContext.tsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr } from '@/lib/format.ts'

export function KitchenPage() {
  useDocumentTitle('Kitchen')
  const { tickets, advance, toggleLine } = useShift()
  const { deductSettledTicket } = useStock()
  const [now, setNow] = useState(() => Date.now())
  const [printTicket, setPrintTicket] = useState<Ticket | null>(null)
  const active = tickets.filter((ticket) => ticket.status === 'pending' || ticket.status === 'preparing' || ticket.status === 'ready')

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000)
    return () => window.clearInterval(timer)
  }, [])

  function next(ticket: Ticket) {
    if (ticket.status === 'ready') deductSettledTicket(ticket)
    advance(ticket.id)
  }

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Kitchen" description="Pending, then preparing, then ready. Completing a ticket deducts the recipe once." />
      {printTicket ? <TicketSheet ticket={printTicket} kind="kot" /> : null}
      {active.length === 0 ? (
        <div className="rounded-2xl border border-line bg-cream px-4 py-8 text-sm text-muted">
          <BotanicalDecoration variant="empty" />
          <p className="mt-2">The pass is clear.</p>
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {active.map((ticket) => {
            const minutes = Math.max(0, Math.floor((now - new Date(ticket.createdAt).getTime()) / 60000))
            return (
              <article key={ticket.id} className="rounded-2xl border border-line bg-cream p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-medium">{ticket.id}</h2>
                    <p className="text-xs text-muted">{ticket.service}{ticket.tableId ? ` · ${ticket.tableId}` : ''} · {minutes} min</p>
                  </div>
                  <p className="text-sm font-medium">{statusLabel(ticket.status)}</p>
                </div>
                <ul className="mt-3 space-y-2 text-sm">
                  {ticket.lines.map((line, index) => (
                    <li key={`${line.itemId}-${index}`}>
                      <button type="button" onClick={() => toggleLine(ticket.id, index)} className="flex w-full items-center justify-between gap-3 text-left">
                        <span className={line.ready ? 'text-muted line-through' : ''}>{line.qty} × {line.name}</span>
                        <span className="text-xs text-muted">{line.ready ? 'Done' : 'Open'}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {ticket.notes ? <p className="mt-3 text-xs">Note: {ticket.notes}</p> : null}
                <p className="mt-3 text-sm tabular-nums">{formatInr(ticket.total)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button type="button" variant="primary" onClick={() => next(ticket)}>
                    {ticket.status === 'pending' ? 'Start' : ticket.status === 'preparing' ? 'Mark ready' : 'Complete'}
                  </Button>
                  <Button type="button" onClick={() => { setPrintTicket(ticket); window.setTimeout(() => window.print(), 50) }}>Print KOT</Button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
