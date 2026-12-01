import { useMemo, useState } from 'react'
import { OrdersChart, ProjectionChart, RevenueChart } from '@/components/dashboard/Charts.tsx'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useStock, type PoStatus } from '@/contexts/StockContext.tsx'
import { cafe, recipesFor, windowOf } from '@/data/cafeDataset.ts'
import { useWorkspace } from '@/contexts/WorkspaceContext.tsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatDay, formatInr, formatNumber } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

const swatches = [
  { name: 'Burnt sienna', hex: '#7C3224' },
  { name: 'Deep terracotta', hex: '#9E472A' },
  { name: 'Classic clay', hex: '#B6563B' },
  { name: 'Canyon clay', hex: '#C57457' },
  { name: 'Soft clay', hex: '#D78567' },
]

const poFlow: PoStatus[] = ['Draft', 'Pending', 'Ordered', 'Partially Received', 'Received']

export function InventoryPage() {
  useDocumentTitle('Inventory')
  const [query, setQuery] = useState('')
  const { onHand, statusOf, movements } = useStock()
  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return cafe.stock.filter((row) => `${row.name} ${row.supplier}`.toLowerCase().includes(needle))
  }, [query])

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Inventory" description="On-hand = opening stock − recipe use on completed orders − waste, plus receipts and settled tickets in this browser. The sample has no purchase history, so most ingredients finish below zero. That shortage is calculated, not a counted shelf." />
      <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ingredient or supplier" aria-label="Search inventory" />
      <div className="overflow-x-auto rounded-lg border border-line bg-cream">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-[11px] uppercase tracking-[0.12em] text-muted">
            <tr>
              {['Ingredient', 'On hand', 'Opening', 'Used', 'Waste', 'Reorder', 'Cost', 'Supplier', 'Status'].map((column) => (
                <th key={column} className="px-3 py-2 font-medium">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const hand = onHand(row.name)
              const status = statusOf(row.name)
              return (
                <tr key={row.name} className="border-t border-line">
                  <td className="px-3 py-2">{row.name}</td>
                  <td className="px-3 py-2 tabular-nums">{hand.toFixed(2)} {row.unit}</td>
                  <td className="px-3 py-2 tabular-nums">{row.opening}</td>
                  <td className="px-3 py-2 tabular-nums">{row.consumed.toFixed(2)}</td>
                  <td className="px-3 py-2 tabular-nums">{row.waste.toFixed(2)}</td>
                  <td className="px-3 py-2 tabular-nums">{row.reorder}</td>
                  <td className="px-3 py-2 tabular-nums">{formatInr(row.unitCost)}</td>
                  <td className="px-3 py-2">{row.supplier}</td>
                  <td className="px-3 py-2"><Badge tone={status === 'Healthy' ? 'sage' : status === 'Out of stock' ? 'danger' : 'warning'}>{status}</Badge></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">Positive stock value at the file balance, before this browser’s receipts: {formatInr(cafe.positiveStockValue)}. Negative balances are not given a value. Session movements: {movements.length}.</p>
    </div>
  )
}

export function RecipesPage() {
  useDocumentTitle('Recipes')
  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Recipes" description="Quantities from recipes.csv. Settling a kitchen ticket deducts these amounts once. Extra Espresso Shot is marked recipe_tracked 0 in the menu file, but it still has a recipe row, so stock uses that row." />
      <div className="grid gap-3 lg:grid-cols-2">
        {cafe.menu.map((item) => {
          const parts = recipesFor(item.id)
          return (
            <article key={item.id} className="rounded-lg border border-line bg-cream p-4">
              <h2 className="text-sm font-medium">{item.name}</h2>
              <p className="text-xs text-muted">{item.category} · estimated cost {formatInr(item.estimatedCost)} · recipe cost {formatInr(cafe.products.find((product) => product.id === item.id)?.recipeCost ?? 0)}</p>
              {parts.length === 0 ? <p className="mt-3 text-sm text-muted">No recipe row.</p> : (
                <ul className="mt-3 space-y-1 text-sm">
                  {parts.map((part) => (
                    <li key={part.ingredient} className="flex justify-between gap-3">
                      <span>{part.ingredient}</span>
                      <span className="tabular-nums text-muted">{part.quantity} {part.unit}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}

export function SuppliersPage() {
  useDocumentTitle('Suppliers')
  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Suppliers" description="Names from suppliers.csv. Phone and email fields are demo placeholders in the file." />
      <div className="grid gap-3 lg:grid-cols-2">
        {cafe.suppliers.map((supplier) => {
          const goods = cafe.stock.filter((row) => row.supplier === supplier.name)
          return (
            <article key={supplier.name} className="rounded-lg border border-line bg-cream p-4 text-sm">
              <h2 className="font-medium">{supplier.name}</h2>
              <p className="mt-1 text-xs text-muted">{supplier.contact} · {supplier.phone} · {supplier.email}</p>
              <p className="mt-3">{goods.map((row) => row.name).join(', ') || 'No ingredient lists this supplier.'}</p>
            </article>
          )
        })}
      </div>
    </div>
  )
}

export function PurchasesPage() {
  useDocumentTitle('Purchases')
  const { purchases, onHand, statusOf, createPurchase, setPurchaseStatus } = useStock()
  const recommended = cafe.stock.filter((row) => statusOf(row.name) !== 'Healthy')

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Purchases" description="A recommendation appears when calculated stock is at or below the reorder level. Creating an order does not add stock. Stock changes only when the order is marked partially received or received, and reversing the status removes that receipt." />
      <div className="space-y-3">
        {recommended.map((row) => (
          <article key={row.name} className="rounded-lg border border-line bg-cream p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-medium">{row.name}</h2>
                <p className="mt-1 text-muted">On hand {onHand(row.name).toFixed(2)} {row.unit}. Reorder level {row.reorder} {row.unit}. Used {row.consumed.toFixed(2)} from completed orders and {row.waste.toFixed(2)} from the waste log.</p>
              </div>
              <Button type="button" variant="primary" onClick={() => createPurchase(row.name)}>Create draft</Button>
            </div>
          </article>
        ))}
      </div>
      {purchases.length === 0 ? <p className="text-sm text-muted">No purchase orders in this browser yet.</p> : (
        <div className="space-y-3">
          {purchases.map((order) => (
            <article key={order.id} className="rounded-lg border border-line bg-cream p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-medium">{order.id} · {order.ingredient}</h2>
                  <p className="mt-1 text-muted">{order.quantity} {order.unit} from {order.supplier}. Applied to stock: {order.applied.toFixed(2)}.</p>
                  <p className="mt-1 text-xs text-muted">{order.reason}</p>
                </div>
                <Badge tone="warning">{order.status}</Badge>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {poFlow.map((status) => (
                  <button key={status} type="button" aria-pressed={order.status === status} onClick={() => setPurchaseStatus(order.id, status)} className={cn('rounded-md border px-2 py-1 text-xs', order.status === status ? 'border-ink bg-ink text-cream' : 'border-line')}>
                    {status}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export function ForecastingPage() {
  useDocumentTitle('Forecasting')
  const model = cafe.forecast
  const chart = model.holdoutChart.map((row) => ({
    label: formatDay(row.date),
    actual: row.actual,
    projected: model.chosenName === 'Straight line' ? row.linear : row.baseline,
  }))
  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Forecasting" description={`Two baselines on daily collected total. The last ${model.holdoutDays} days were held out. Training used the earlier ${model.trainDays} days only. This is not a trained machine-learning model.`} />
      <section className="grid gap-3 sm:grid-cols-2">
        <Stat label="Weekday average MAE" value={formatInr(model.baseline.mae)} />
        <Stat label="Weekday average RMSE" value={formatInr(model.baseline.rmse)} />
        <Stat label="Straight line MAE" value={formatInr(model.linear.mae)} />
        <Stat label="Straight line RMSE" value={formatInr(model.linear.rmse)} />
      </section>
      <p className="text-sm leading-relaxed text-muted">
        The lower MAE is the {model.chosenName}. Holdout R² for that choice is {model.chosen.r2 === null ? 'unavailable' : model.chosen.r2.toFixed(3)}. A negative R² means the holdout average would have been closer than the forecast. No confidence band is shown. The series is synthetic and only {cafe.daily.length} days long.
      </p>
      <div className="rounded-lg border border-line bg-cream px-4 py-4">
        <h2 className="text-sm font-medium">Holdout: actual and {model.chosenName}</h2>
        <ProjectionChart data={chart} />
      </div>
      <div className="rounded-lg border border-line bg-cream px-4 py-4">
        <h2 className="text-sm font-medium">Next 7 dates after {cafe.dateMax}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {model.forward.map((row) => (
            <li key={row.date} className="flex justify-between text-sm">
              <span>{row.date}</span>
              <span className="tabular-nums">{formatInr(row.predicted)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function AnalyticsPage() {
  useDocumentTitle('Analytics')
  const [days, setDays] = useState<7 | 30 | 90>(30)
  const window = windowOf(days)
  const series = cafe.daily.slice(-days).map((row) => ({ label: formatDay(row.date), revenue: row.revenue, units: row.orders }))
  const low = [...cafe.products].sort((a, b) => a.quantity - b.quantity).slice(0, 5)

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Analytics"
        description="Every figure is summed from the synthetic order files. Estimated margin uses the menu file’s estimated unit cost, not an audited profit."
        actions={
          <div role="group" aria-label="Date window" className="inline-flex rounded-md border border-line bg-cream p-0.5">
            {([7, 30, 90] as const).map((option) => (
              <button key={option} type="button" aria-pressed={days === option} onClick={() => setDays(option)} className={cn('rounded px-2.5 py-1 text-xs', days === option ? 'bg-espresso text-cream' : 'text-muted')}>{option} days</button>
            ))}
          </div>
        }
      />
      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Collected" value={formatInr(window.revenue)} />
        <Stat label="Orders" value={formatNumber(window.orders)} />
        <Stat label="Average order" value={formatInr(window.aov)} />
      </section>
      <div className="rounded-lg border border-line bg-cream px-4 py-4">
        <h2 className="text-sm font-medium">Daily collected total</h2>
        <RevenueChart data={series} />
      </div>
      <div className="rounded-lg border border-line bg-cream px-4 py-4">
        <h2 className="text-sm font-medium">Hourly orders, full sample</h2>
        <OrdersChart data={cafe.hourly.map((row) => ({ label: `${row.hour}:00`, units: row.orders }))} name="Orders" />
      </div>
      <section className="grid gap-4 lg:grid-cols-2">
        <SimpleTable title="Payment method" columns={['Method', 'Collected', 'Orders']} rows={cafe.payments.map((row) => [row.name, formatInr(row.revenue), formatNumber(row.orders)])} />
        <SimpleTable title="Weekday" columns={['Day', 'Collected', 'Orders']} rows={cafe.weekdays.map((row) => [row.name, formatInr(row.revenue), formatNumber(row.orders)])} />
        <SimpleTable title="Category line sales" columns={['Category', 'Line total', 'Quantity']} rows={cafe.categories.map((row) => [row.name, formatInr(row.revenue), formatNumber(row.quantity)])} />
        <SimpleTable title="Lowest quantity" columns={['Item', 'Quantity', 'Line total']} rows={low.map((row) => [row.name, formatNumber(row.quantity), formatInr(row.revenue)])} />
      </section>
      <section className="rounded-lg border border-line bg-cream">
        <h2 className="px-3 pt-3 text-sm font-medium">Menu engineering</h2>
        <p className="px-3 pt-1 text-xs text-muted">A Star is at or above the median quantity ({formatNumber(cafe.medianQuantity)}) and the median estimated margin ({formatInr(cafe.medianMargin)}). Margin is price minus estimated unit cost.</p>
        <SimpleTable title="" columns={['Item', 'Qty', 'Margin', 'Class']} rows={cafe.engineering.map((row) => [row.name, formatNumber(row.quantity), formatInr(row.margin), row.classification])} />
      </section>
    </div>
  )
}

export function ReportsPage() {
  useDocumentTitle('Reports')
  const reportWindow = windowOf(30)

  function downloadProducts() {
    const header = ['item', 'category', 'quantity', 'line_total_inr', 'estimated_margin_inr', 'class']
    const lines = cafe.engineering.map((item) => [item.name, item.category, item.quantity, item.revenue.toFixed(2), item.margin.toFixed(2), item.classification].join(','))
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'cafeiq-menu-engineering.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Reports"
        description="A printable slice of the synthetic sample. The download is the menu-engineering table."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={downloadProducts}>Download menu CSV</Button>
            <Button type="button" variant="primary" onClick={() => globalThis.print()}>Print</Button>
          </div>
        }
      />
      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Collected, last 30 dates" value={formatInr(reportWindow.revenue)} />
        <Stat label="Orders" value={formatNumber(reportWindow.orders)} />
        <Stat label="Average order" value={formatInr(reportWindow.aov)} />
      </section>
      <SimpleTable title="Category" columns={['Category', 'Line total', 'Quantity']} rows={cafe.categories.map((row) => [row.name, formatInr(row.revenue), formatNumber(row.quantity)])} />
    </div>
  )
}

export function SettingsPage() {
  useDocumentTitle('Settings')
  const { workspace } = useWorkspace()
  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Settings" description="The workspace name and tax are saved in this browser from Add café." />
      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-lg border border-line bg-cream p-4 text-sm">
          <h2 className="font-medium">Café profile</h2>
          <dl className="mt-3 space-y-2">
            <Setting label="Name" value={workspace.name} />
            <Setting label="Address" value={workspace.address} />
            <Setting label="Currency" value="INR" />
            <Setting label="Sample tax" value={`${(workspace.taxRate * 100).toFixed(0)}% on the counter ticket`} />
            <Setting label="Dataset" value={cafe.label} />
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted">There is no Firebase project in this build. Orders in the sample stay in the CSV. Tickets you settle stay in this browser.</p>
        </article>
        <article className="rounded-lg border border-line bg-cream p-4">
          <h2 className="text-sm font-medium">Palette</h2>
          <ul className="mt-3 grid grid-cols-2 gap-3">
            {swatches.map((swatch) => (
              <li key={swatch.hex}>
                <div className="h-14 rounded-md border border-line" style={{ background: swatch.hex }} />
                <p className="mt-1 text-sm">{swatch.name}</p>
                <p className="text-xs text-muted">{swatch.hex}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  )
}

function SimpleTable({ title, columns, rows }: { title: string; columns: string[]; rows: string[][] }) {
  return (
    <section className="rounded-lg border border-line bg-cream">
      {title ? <h2 className="px-3 pt-3 text-sm font-medium">{title}</h2> : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead className="text-[11px] uppercase tracking-[0.12em] text-muted">
            <tr>{columns.map((column) => <th key={column} className="px-3 py-2 font-medium">{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row[0]}-${index}`} className="border-t border-line">
                {row.map((cell, cellIndex) => <td key={`${columns[cellIndex]}-${index}`} className="px-3 py-2 tabular-nums">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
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

function Setting({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  )
}
