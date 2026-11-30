import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { useShift } from '@/contexts/ShiftContext.tsx'
import { tables } from '@/data/floor.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

export function FloorPage() {
  useDocumentTitle('Floor')
  const { tickets } = useShift()
  const open = tickets.filter((ticket) => ticket.status !== 'settled' && ticket.tableId)

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Floor"
        description="Sample room for Atelier Coffee. A table stays occupied while its ticket is in the kitchen or ready. Settling it frees the seat. This shift is kept in this browser tab."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tables.map((table) => {
          const ticket = open.find((item) => item.tableId === table.id)
          const tone = !ticket ? 'border-line bg-cream' : ticket.status === 'ready' ? 'border-clay bg-clay-soft' : 'border-ink bg-cream'
          return (
            <Link key={table.id} to={`/pos?table=${table.id}`} className={cn('rounded-lg border p-4', tone)}>
              <p className="font-serif text-2xl leading-none">{table.id}</p>
              <p className="mt-2 text-xs text-muted">{table.area} · {table.seats} seats</p>
              <p className="mt-3 text-sm font-medium">{ticket ? (ticket.status === 'ready' ? 'Ready to serve' : 'In the kitchen') : 'Open'}</p>
              {ticket ? <p className="mt-1 text-xs tabular-nums text-muted">{ticket.id} · {formatInr(ticket.total)}</p> : <p className="mt-1 text-xs text-muted">Open a dine-in ticket</p>}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
