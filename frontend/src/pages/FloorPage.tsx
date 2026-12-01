import { Link } from 'react-router-dom'
import { BrandIcon } from '@/components/brand/marks.tsx'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { statusLabel, useShift } from '@/contexts/ShiftContext.tsx'
import { useWorkspace } from '@/contexts/WorkspaceContext.tsx'
import { floorPlan } from '@/data/floor.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

export function FloorPage() {
  useDocumentTitle('Floor')
  const { tickets } = useShift()
  const { workspace } = useWorkspace()
  const seats = floorPlan.filter((table) => table.id === 'Counter' || Number(table.id.slice(1)) <= workspace.tables)
  const open = tickets.filter((ticket) => ticket.status !== 'completed' && ticket.status !== 'cancelled' && ticket.tableId)

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Floor" description={`${workspace.name} · ${workspace.hours}`} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {seats.map((table) => {
          const ticket = open.find((item) => item.tableId === table.id)
          const tone = !ticket ? 'border-line bg-cream' : ticket.status === 'ready' ? 'border-clay bg-clay-soft' : 'border-espresso bg-cream'
          const href = table.id === 'Counter' ? '/pos?service=Counter' : `/pos?table=${table.id}`
          return (
            <Link key={table.id} to={href} className={cn('rounded-2xl border p-4 shadow-sm transition-colors hover:border-espresso', tone)}>
              <BrandIcon name={table.id === 'Counter' ? 'counter' : 'floor'} className="mb-2 size-5 text-espresso" />
              <p className="font-serif text-2xl leading-none">{table.id}</p>
              <p className="mt-2 text-xs text-muted">{table.area}{table.id === 'Counter' ? '' : ` · ${table.seats} seats`}</p>
              <p className="mt-3 text-sm font-medium">{ticket ? statusLabel(ticket.status) : 'Available'}</p>
              <p className="mt-1 text-xs tabular-nums text-muted">{ticket ? `${ticket.id} · ${formatInr(ticket.total)}` : 'Open a ticket'}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
