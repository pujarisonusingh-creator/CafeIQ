import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useShift, type ServiceType } from '@/contexts/ShiftContext.tsx'
import { useWorkspace } from '@/contexts/WorkspaceContext.tsx'
import { cafe, findMenuItem } from '@/data/cafeDataset.ts'
import { floorPlan } from '@/data/floor.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

type CartLine = { key: string; itemId: string; qty: number }
const payments = ['UPI', 'Cash', 'Card', 'Other'] as const
const services: ServiceType[] = ['Dine-in', 'Takeaway', 'Counter']

export function PosPage() {
  useDocumentTitle('Point of Sale')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [lines, setLines] = useState<CartLine[]>([])
  const [discount, setDiscount] = useState(0)
  const [payment, setPayment] = useState<(typeof payments)[number]>('UPI')
  const [service, setService] = useState<ServiceType>('Dine-in')
  const [tableId, setTableId] = useState('T1')
  const [notes, setNotes] = useState('')
  const [params] = useSearchParams()
  const { sendTicket } = useShift()
  const { workspace } = useWorkspace()
  const seats = floorPlan.filter((table) => table.id !== 'Counter')

  useEffect(() => {
    const requested = params.get('table')
    if (requested && floorPlan.some((table) => table.id === requested)) {
      setService('Dine-in')
      setTableId(requested)
    }
    if (params.get('service') === 'Counter') setService('Counter')
  }, [params])

  const categories = ['All', ...new Set(cafe.menu.map((item) => item.category))]
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return cafe.menu.filter((item) => {
      const categoryMatch = category === 'All' || item.category === category
      const textMatch = needle.length === 0 || `${item.name} ${item.category}`.toLowerCase().includes(needle)
      return categoryMatch && textMatch
    })
  }, [category, query])

  function add(itemId: string) {
    setLines((current) => {
      const existing = current.find((line) => line.itemId === itemId)
      if (!existing) return [...current, { key: itemId, itemId, qty: 1 }]
      return current.map((line) => (line.itemId === itemId ? { ...line, qty: line.qty + 1 } : line))
    })
  }

  function setQty(key: string, qty: number) {
    setLines((current) => current.flatMap((line) => {
      if (line.key !== key) return [line]
      if (qty <= 0) return []
      return [{ ...line, qty }]
    }))
  }

  const priced = lines.flatMap((line) => {
    const item = findMenuItem(line.itemId)
    if (!item) return []
    return [{ ...line, name: item.name, amount: item.price * line.qty }]
  })
  const subtotal = priced.reduce((sum, line) => sum + line.amount, 0)
  const discountAmount = subtotal * (discount / 100)
  const afterDiscount = subtotal - discountAmount
  const tax = afterDiscount * workspace.taxRate
  const cgst = tax / 2
  const sgst = tax - cgst
  const total = afterDiscount + tax

  function fireTicket() {
    if (priced.length === 0) return
    sendTicket({
      service,
      tableId: service === 'Dine-in' ? tableId : service === 'Counter' ? 'Counter' : null,
      payment,
      notes,
      lines: priced.map((line) => ({ itemId: line.itemId, name: line.name, size: 'Single', qty: line.qty, amount: line.amount, addons: '' })),
      subtotal,
      discount: discountAmount,
      cgst,
      sgst,
      total,
    })
    setLines([])
  }

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Point of Sale"
        description={`${workspace.name}. Stock moves when the kitchen completes the ticket.`}
      />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the sample menu" aria-label="Search the sample menu" />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
                className={cn('rounded-full border px-3 py-1 text-xs', category === name ? 'border-ink bg-ink text-cream' : 'border-line bg-cream text-muted')}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {visible.map((item) => (
              <article key={item.id} className="rounded-lg border border-line bg-cream p-3">
                <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{item.category}</p>
                <h2 className="mt-1 text-sm font-medium">{item.name}</h2>
                <p className="mt-1 text-xs text-muted">{item.category}</p>
                <button
                  type="button"
                  onClick={() => add(item.id)}
                  className="mt-3 rounded-md border border-line px-2 py-1 text-xs hover:border-clay hover:text-clay"
                >
                  Add · {formatInr(item.price)}
                </button>
              </article>
            ))}
          </div>
        </div>
        <aside className="rounded-lg border border-line bg-cream p-4">
          <h2 className="text-sm font-medium">Ticket</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {services.map((option) => (
              <button key={option} type="button" aria-pressed={service === option} onClick={() => setService(option)} className={cn('rounded-md border px-2 py-1 text-xs', service === option ? 'border-ink bg-ink text-cream' : 'border-line')}>{option}</button>
            ))}
          </div>
          {service === 'Dine-in' ? (
            <label className="mt-3 block text-xs text-muted">
              Table
              <select value={tableId} onChange={(event) => setTableId(event.target.value)} className="mt-1 h-9 w-full rounded-md border border-line bg-cream px-2 text-sm text-ink">
                {seats.map((table) => <option key={table.id} value={table.id}>{table.id} · {table.area}</option>)}
              </select>
            </label>
          ) : null}
          {priced.length === 0 ? <p className="mt-4 text-sm text-muted">Add a size to start a sample ticket.</p> : null}
          <ul className="mt-3 space-y-3">
            {priced.map((line) => (
              <li key={line.key} className="text-sm">
                <div className="flex items-start justify-between gap-2">
                  <span>{line.name}</span>
                  <span className="tabular-nums">{formatInr(line.amount)}</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <Button type="button" size="sm" onClick={() => setQty(line.key, line.qty - 1)} aria-label={`Decrease ${line.name}`}>−</Button>
                  <span className="w-6 text-center text-xs tabular-nums">{line.qty}</span>
                  <Button type="button" size="sm" onClick={() => setQty(line.key, line.qty + 1)} aria-label={`Increase ${line.name}`}>+</Button>
                </div>
              </li>
            ))}
          </ul>
          <label className="mt-4 block text-xs text-muted" htmlFor="notes">Note for the kitchen</label>
          <Input id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} className="mt-1" />
          <label className="mt-4 block text-xs text-muted" htmlFor="discount">Discount %</label>
          <Input
            id="discount"
            type="number"
            min={0}
            max={100}
            value={discount}
            onChange={(event) => setDiscount(clampDiscount(Number(event.target.value)))}
            className="mt-1"
          />
          <dl className="mt-4 space-y-1 text-sm">
            <Row label="Subtotal" value={formatInr(subtotal)} />
            <Row label="Discount" value={formatInr(discountAmount)} />
            <Row label={`CGST ${((workspace.taxRate / 2) * 100).toFixed(1)}%`} value={formatInr(cgst)} />
            <Row label={`SGST ${((workspace.taxRate / 2) * 100).toFixed(1)}%`} value={formatInr(sgst)} />
            <Row label="Total" value={formatInr(total)} strong />
          </dl>
          <p className="mt-4 text-xs text-muted">Payment method</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {payments.map((method) => (
              <button key={method} type="button" aria-pressed={payment === method} onClick={() => setPayment(method)} className={cn('rounded-md border px-2 py-1 text-xs', payment === method ? 'border-ink bg-ink text-cream' : 'border-line')}>
                {method}
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-md bg-canvas px-3 py-3 text-xs leading-relaxed">
            <p className="font-medium text-ink">Sample receipt · {payment}</p>
            <p className="mt-1 text-muted">{workspace.name}. {service}{service === 'Dine-in' ? ` ${tableId}` : ''}. Total {formatInr(total)}.</p>
          </div>
          <Button type="button" variant="primary" className="mt-3 w-full" onClick={fireTicket} disabled={lines.length === 0}>Send to kitchen</Button>
          <Button type="button" className="mt-2 w-full" onClick={() => setLines([])} disabled={lines.length === 0}>Clear ticket</Button>
        </aside>
      </div>
    </div>
  )
}

function clampDiscount(value: number) {
  if (!Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, value))
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn('flex justify-between gap-3', strong && 'border-t border-line pt-2 font-medium')}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}
