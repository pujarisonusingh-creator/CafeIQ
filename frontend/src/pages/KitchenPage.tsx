import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Button } from '@/components/ui/button.tsx'
import { useShift } from '@/contexts/ShiftContext.tsx'
import { useStock } from '@/contexts/StockContext.tsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr } from '@/lib/format.ts'

export function KitchenPage() {
  useDocumentTitle('Kitchen')
  const { tickets, markReady, settle } = useShift()
  const { deductSettledTicket } = useStock()
  const active = tickets.filter((ticket) => ticket.status !== 'settled')

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Kitchen"
        description="Tickets fired from Point of Sale in this browser. Marking a ticket ready tells the floor it can be served. There is no printer and nothing is stored on a server."
      />
      {active.length === 0 ? (
        <p className="rounded-lg border border-line bg-cream px-4 py-6 text-sm text-muted">No open tickets. Send one from Point of Sale.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {active.map((ticket) => (
            <article key={ticket.id} className="rounded-lg border border-line bg-cream p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-medium">{ticket.id}</h2>
                  <p className="text-xs text-muted">{ticket.at} · {ticket.service}{ticket.tableId ? ` · ${ticket.tableId}` : ''} · {ticket.payment}</p>
                </div>
                <p className="text-sm font-medium">{ticket.status === 'ready' ? 'Ready' : 'Fired'}</p>
              </div>
              <ul className="mt-3 space-y-1 text-sm">
                {ticket.lines.map((line) => (
                  <li key={`${line.name}-${line.size}-${line.addons}`} className="flex justify-between gap-3">
                    <span>{line.qty} × {line.name} <span className="text-muted">{line.size}{line.addons ? ` · ${line.addons}` : ''}</span></span>
                    <span className="tabular-nums">{formatInr(line.amount)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm">Total {formatInr(ticket.total)} <span className="text-xs text-muted">including the sample tax split</span></p>
              <div className="mt-3 flex gap-2">
                <Button type="button" variant="primary" onClick={() => markReady(ticket.id)} disabled={ticket.status !== 'kitchen'}>Mark ready</Button>
                <Button type="button" onClick={() => { deductSettledTicket(ticket); settle(ticket.id) }}>Settle</Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
