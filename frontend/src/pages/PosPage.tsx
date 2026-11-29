import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { catalog, catalogCategories, findItem } from '@/data/cafeCatalog.ts'
import { cafeProfile, menuSizes, type MenuSizeId } from '@/data/cafeProfile.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

type CartLine = { key: string; itemId: string; sizeId: MenuSizeId; qty: number }
const payments = ['UPI', 'Cash', 'Card', 'Other'] as const

export function PosPage() {
  useDocumentTitle('Point of Sale')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [lines, setLines] = useState<CartLine[]>([])
  const [discount, setDiscount] = useState(0)
  const [payment, setPayment] = useState<(typeof payments)[number]>('UPI')

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return catalog.filter((item) => {
      const categoryMatch = category === 'All' || item.category === category
      const textMatch = needle.length === 0 || `${item.name} ${item.detail}`.toLowerCase().includes(needle)
      return categoryMatch && textMatch
    })
  }, [category, query])

  function add(itemId: string, sizeId: MenuSizeId) {
    const key = `${itemId}:${sizeId}`
    setLines((current) => {
      const existing = current.find((line) => line.key === key)
      if (!existing) return [...current, { key, itemId, sizeId, qty: 1 }]
      return current.map((line) => (line.key === key ? { ...line, qty: line.qty + 1 } : line))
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
    const item = findItem(line.itemId)
    const price = item?.prices[line.sizeId]
    if (!item || price == null) return []
    return [{ ...line, name: item.name, price, amount: price * line.qty }]
  })
  const subtotal = priced.reduce((sum, line) => sum + line.amount, 0)
  const discountAmount = subtotal * (discount / 100)
  const afterDiscount = subtotal - discountAmount
  const tax = afterDiscount * cafeProfile.taxRate
  const total = afterDiscount + tax

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Point of Sale"
        description="Sample catalog only. The total below is calculated in the browser and is not saved."
      />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the sample menu" aria-label="Search the sample menu" />
          </div>
          <div className="flex flex-wrap gap-2">
            {['All', ...catalogCategories.map((entry) => entry.name)].map((name) => (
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
                <p className="mt-1 text-xs text-muted">{item.detail}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {Object.entries(item.prices).map(([sizeId, price]) => (
                    <button
                      key={sizeId}
                      type="button"
                      onClick={() => add(item.id, sizeId as MenuSizeId)}
                      className="rounded-md border border-line px-2 py-1 text-xs hover:border-clay hover:text-clay"
                    >
                      {sizeName(sizeId)} · {formatInr(price ?? 0)}
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
        <aside className="rounded-lg border border-line bg-cream p-4">
          <h2 className="text-sm font-medium">Ticket</h2>
          <p className="mt-1 text-xs text-muted">Not written to a database.</p>
          {priced.length === 0 ? <p className="mt-4 text-sm text-muted">Add a size to start a sample ticket.</p> : null}
          <ul className="mt-3 space-y-3">
            {priced.map((line) => (
              <li key={line.key} className="text-sm">
                <div className="flex items-start justify-between gap-2">
                  <span>{line.name}<span className="block text-xs text-muted">{sizeName(line.sizeId)}</span></span>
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
            <Row label={`${cafeProfile.taxLabel} ${(cafeProfile.taxRate * 100).toFixed(0)}%`} value={formatInr(tax)} />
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
            <p className="mt-1 text-muted">{cafeProfile.name}. Total {formatInr(total)}. This preview is discarded when you clear the ticket.</p>
          </div>
          <Button type="button" className="mt-3 w-full" onClick={() => setLines([])} disabled={lines.length === 0}>Clear ticket</Button>
        </aside>
      </div>
    </div>
  )
}

function sizeName(sizeId: string) {
  if (sizeId === 'each') return 'Single'
  return menuSizes.find((size) => size.id === sizeId)?.label ?? sizeId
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
