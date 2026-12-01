import type { Ticket } from '@/contexts/ShiftContext.tsx'
import { statusLabel } from '@/contexts/ShiftContext.tsx'
import { useWorkspace } from '@/contexts/WorkspaceContext.tsx'
import { formatInr } from '@/lib/format.ts'

export function TicketSheet({ ticket, kind }: { ticket: Ticket; kind: 'receipt' | 'kot' }) {
  const { workspace } = useWorkspace()
  return (
    <article className="print-sheet mx-auto max-w-sm bg-cream px-4 py-4 text-sm text-ink">
      <header className="text-center">
        <p className="font-serif text-xl">{workspace.name}</p>
        <p className="text-xs text-muted">{workspace.address}</p>
        <p className="mt-2 text-xs uppercase tracking-[0.14em]">{kind === 'kot' ? 'Kitchen ticket' : 'Receipt'}</p>
      </header>
      <dl className="mt-3 space-y-1 text-xs">
        <Row label="Order" value={ticket.id} />
        <Row label="Time" value={ticket.at} />
        <Row label="Type" value={ticket.service} />
        {ticket.tableId ? <Row label="Table" value={ticket.tableId} /> : null}
        <Row label="Status" value={statusLabel(ticket.status)} />
        {kind === 'receipt' ? <Row label="Payment" value={ticket.payment} /> : null}
      </dl>
      <ul className="mt-3 space-y-1 border-t border-dashed border-line pt-3">
        {ticket.lines.map((line) => (
          <li key={`${line.itemId}-${line.name}`} className="flex justify-between gap-3">
            <span>{line.qty} × {line.name}</span>
            {kind === 'receipt' ? <span className="tabular-nums">{formatInr(line.amount)}</span> : null}
          </li>
        ))}
      </ul>
      {ticket.notes ? <p className="mt-3 text-xs">Note: {ticket.notes}</p> : null}
      {kind === 'receipt' ? (
        <dl className="mt-3 space-y-1 border-t border-dashed border-line pt-3">
          <Row label="Subtotal" value={formatInr(ticket.subtotal)} />
          <Row label="Discount" value={formatInr(ticket.discount)} />
          <Row label="CGST" value={formatInr(ticket.cgst)} />
          <Row label="SGST" value={formatInr(ticket.sgst)} />
          <Row label="Total" value={formatInr(ticket.total)} />
        </dl>
      ) : null}
      <p className="mt-3 text-center text-[11px] text-muted">{kind === 'receipt' ? 'Tax split is the café’s sample rate. This is not a GST invoice.' : 'Fire in the order listed.'}</p>
    </article>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
