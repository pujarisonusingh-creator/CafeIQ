import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Input } from '@/components/ui/input.tsx'
import { SegmentedControl } from '@/components/ui/segmented-control.tsx'
import { csvSample, salesWindow, type WindowKey } from '@/data/csvView.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatAmount, formatNumber } from '@/lib/format.ts'

export function OrdersPage() {
  useDocumentTitle('Orders')
  const [period, setPeriod] = useState<WindowKey>('30')
  const [query, setQuery] = useState('')
  const window = useMemo(() => salesWindow(Number(period), 'day'), [period])
  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return csvSample.preview.filter((row) => {
      if (!needle) return true
      return `${row.date} ${row.store} ${row.product} ${row.category} ${row.region}`.toLowerCase().includes(needle)
    })
  }, [query])

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Orders"
        description="The CSV has sales lines, not café tickets. Totals count every line in the selected dates. The table is the last 40 lines."
        actions={
          <SegmentedControl
            label="Dataset window"
            value={period}
            onChange={setPeriod}
            options={[
              { value: '30', label: '30 days' },
              { value: '90', label: '90 days' },
              { value: '365', label: '365 days' },
            ]}
          />
        }
      />
      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Amount" value={formatAmount(window.revenue)} />
        <Stat label="Units sold" value={formatNumber(window.units)} />
        <Stat label="Sales lines" value={formatNumber(window.lines)} />
      </section>
      <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the 40-line preview" aria-label="Search sales lines" />
      <div className="overflow-x-auto rounded-lg border border-line bg-cream">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-[11px] uppercase tracking-[0.12em] text-muted">
            <tr>
              {['Date', 'Store', 'Product', 'Category', 'Region', 'Units', 'Price', 'Discount', 'Amount'].map((heading) => (
                <th key={heading} className="px-3 py-2 font-medium">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.date}-${row.store}-${row.product}-${row.category}`} className="border-t border-line">
                <td className="px-3 py-2">{row.date}</td>
                <td className="px-3 py-2">{row.store}</td>
                <td className="px-3 py-2">{row.product}</td>
                <td className="px-3 py-2">{row.category}</td>
                <td className="px-3 py-2">{row.region}</td>
                <td className="px-3 py-2 tabular-nums">{row.unitsSold}</td>
                <td className="px-3 py-2 tabular-nums">{row.price.toFixed(2)}</td>
                <td className="px-3 py-2 tabular-nums">{row.discount}%</td>
                <td className="px-3 py-2 tabular-nums">{formatAmount(row.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? <p className="px-3 py-6 text-sm text-muted">No preview line matches that search.</p> : null}
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-lg border border-line bg-cream px-3.5 py-3">
      <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-2 text-xl font-medium tabular-nums">{value}</p>
    </article>
  )
}
