import { useMemo, useState } from 'react'
import { ProjectionChart, RevenueChart } from '@/components/dashboard/Charts.tsx'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { catalog, sampleRecipes } from '@/data/cafeCatalog.ts'
import { cafeProfile } from '@/data/cafeProfile.ts'
import { datasetInspection } from '@/data/datasetInspection.ts'
import { csvSample, salesWindow, type WindowKey } from '@/data/csvView.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatAmount, formatDay, formatNumber } from '@/lib/format.ts'
import { api } from '@/services/api.ts'

const swatches = [
  { name: 'Terracotta clay', hex: '#C4624A' },
  { name: 'Olive accent', hex: '#7D8F6F' },
  { name: 'Soft limestone', hex: '#F4F0E8' },
  { name: 'Deep clay', hex: '#4A2C2A' },
]

export function InventoryPage() {
  useDocumentTitle('Inventory')
  const [query, setQuery] = useState('')
  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return csvSample.products.filter((product) => `${product.id} ${product.category}`.toLowerCase().includes(needle))
  }, [query])

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Inventory" description="Closing Inventory Level from sales_data.csv. There is no reorder level, unit, or supplier column, so no stock status is assigned." />
      <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search product or category" aria-label="Search inventory" />
      <DataTable
        columns={['Product', 'Category', 'Last level', 'Last date', 'Average level', 'Units sold', 'Units ordered']}
        rows={rows.map((product) => [product.id, product.category, formatNumber(product.lastInventory), product.lastDate, product.avgInventory.toFixed(1), formatNumber(product.units), formatNumber(product.unitsOrdered)])}
      />
    </div>
  )
}

export function RecipesPage() {
  useDocumentTitle('Recipes')
  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Recipes" description="Sample quantities for the café catalog. The CSV has no recipe columns. A café replaces these amounts before any stock deduction." />
      <div className="grid gap-3 lg:grid-cols-2">
        {sampleRecipes.map((recipe) => {
          const item = catalog.find((entry) => entry.id === recipe.itemId)
          return (
            <article key={recipe.itemId} className="rounded-lg border border-line bg-cream p-4">
              <h2 className="text-sm font-medium">{item?.name}</h2>
              <p className="text-xs text-muted">{item?.category} · regular-size default</p>
              <ul className="mt-3 space-y-1 text-sm">
                {recipe.parts.map((part) => (
                  <li key={part.name} className="flex justify-between gap-3">
                    <span>{part.name}</span>
                    <span className="tabular-nums text-muted">{part.qty} {part.unit}</span>
                  </li>
                ))}
              </ul>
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
      <PageHeader title="Suppliers" description="sales_data.csv has stores and regions. It has no supplier name, email, phone, or address, so none are invented." />
      <section className="grid gap-4 lg:grid-cols-2">
        <GroupTable title="Stores" rows={csvSample.stores} />
        <GroupTable title="Regions" rows={csvSample.regions} />
      </section>
    </div>
  )
}

export function PurchasesPage() {
  useDocumentTitle('Purchases')
  const rows = [...csvSample.products].sort((a, b) => b.unitsOrdered - a.unitsOrdered)
  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Purchases" description={`Units Ordered across the file: ${formatNumber(csvSample.totals.unitsOrdered)}. That column is not a purchase order, and the file has no purchase cost, so no purchase total is shown.`} />
      <DataTable
        columns={['Product', 'Category', 'Units ordered', 'Units sold']}
        rows={rows.map((product) => [product.id, product.category, formatNumber(product.unitsOrdered), formatNumber(product.units)])}
      />
    </div>
  )
}

export function ForecastingPage() {
  useDocumentTitle('Forecasting')
  const baseline = csvSample.baseline
  const chart = baseline.holdout.map((row) => ({ label: formatDay(row.date), actual: row.actual, projected: row.predicted }))
  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Forecasting" description="A straight-line baseline on daily sales amount. It is not a trained ARIMA or regression model." />
      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Holdout MAE" value={formatAmount(baseline.mae)} />
        <Stat label="Holdout RMSE" value={formatAmount(baseline.rmse)} />
        <Stat label="Holdout R²" value={baseline.r2 === null ? '—' : String(baseline.r2)} />
      </section>
      <p className="text-sm leading-relaxed text-muted">{baseline.method} R² below zero means the line fits the last {baseline.holdoutDays} days worse than predicting the holdout average. No confidence band is shown.</p>
      <div className="rounded-lg border border-line bg-cream px-4 py-4">
        <h2 className="text-sm font-medium">Last {baseline.holdoutDays} days: actual and baseline</h2>
        <ProjectionChart data={chart} />
      </div>
      <div className="rounded-lg border border-line bg-cream px-4 py-4">
        <h2 className="text-sm font-medium">Forward baseline, next 14 dates</h2>
        <p className="mt-1 text-xs text-muted">Extended from the full series. Given the holdout error, use this as a reference line only.</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {baseline.forward.slice(0, 14).map((row) => (
            <li key={row.date} className="flex justify-between text-sm">
              <span>{row.date}</span>
              <span className="tabular-nums">{formatAmount(row.predicted)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-lg border border-line bg-cream px-4 py-4">
        <h2 className="text-sm font-medium">Columns inspected in the file</h2>
        <DataTable columns={['Column', 'Kind', 'Role']} rows={datasetInspection.fields.map((field) => [field.name, field.kind, field.role])} />
      </div>
    </div>
  )
}

export function AnalyticsPage() {
  useDocumentTitle('Analytics')
  const [period, setPeriod] = useState<WindowKey>('90')
  const model = useMemo(() => salesWindow(Number(period), 'week'), [period])
  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Analytics"
        description="The weekly chart follows the date window. Category, store, region, and weekday tables are the full file, because the summary is not stored by product and day."
        actions={<WindowControl value={period} onChange={setPeriod} />}
      />
      <div className="rounded-lg border border-line bg-cream px-4 py-4">
        <h2 className="text-sm font-medium">Weekly amount</h2>
        <RevenueChart data={model.series} />
      </div>
      <section className="grid gap-4 lg:grid-cols-2">
        <GroupTable title="Category" rows={csvSample.categories} />
        <GroupTable title="Store" rows={csvSample.stores} />
        <GroupTable title="Region" rows={csvSample.regions} />
        <GroupTable title="Weekday" rows={csvSample.weekdays} />
      </section>
    </div>
  )
}

export function ReportsPage() {
  useDocumentTitle('Reports')
  const [period, setPeriod] = useState<WindowKey>('90')
  const model = useMemo(() => salesWindow(Number(period), 'day'), [period])

  function downloadProducts() {
    const header = ['product', 'category', 'revenue', 'units', 'units_ordered', 'last_inventory', 'last_date']
    const lines = csvSample.products.map((product) => [product.id, product.category, product.revenue, product.units, product.unitsOrdered, product.lastInventory, product.lastDate].join(','))
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'cafeiq-sales-data-products.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Reports"
        description="Printable summary of the imported file. The download is the product table derived from sales_data.csv."
        actions={
          <div className="flex flex-wrap gap-2">
            <WindowControl value={period} onChange={setPeriod} />
            <Button type="button" onClick={downloadProducts}>Download product CSV</Button>
            <Button type="button" variant="primary" onClick={() => window.print()}>Print</Button>
          </div>
        }
      />
      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label={`Amount, last ${period} days`} value={formatAmount(model.revenue)} />
        <Stat label="Units sold" value={formatNumber(model.units)} />
        <Stat label="Sales lines" value={formatNumber(model.lines)} />
      </section>
      <GroupTable title="Category" rows={csvSample.categories} />
      <p className="text-xs text-muted">Category rows are the full file. The three figures above follow the date window.</p>
    </div>
  )
}

export function SettingsPage() {
  useDocumentTitle('Settings')
  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Settings" description="Sample profile and the colour palette. Nothing on this page is saved yet." />
      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-lg border border-line bg-cream p-4 text-sm">
          <h2 className="font-medium">Café profile</h2>
          <dl className="mt-3 space-y-2">
            <Setting label="Name" value={cafeProfile.name} />
            <Setting label="City" value={cafeProfile.city} />
            <Setting label="Menu currency" value={cafeProfile.currency} />
            <Setting label="Tax" value={`${cafeProfile.taxLabel} ${(cafeProfile.taxRate * 100).toFixed(0)}%`} />
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted">{cafeProfile.note}</p>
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
      <article className="rounded-lg border border-line bg-cream p-4 text-sm">
        <h2 className="font-medium">API</h2>
        <p className="mt-2">Base URL {String(api.defaults.baseURL)}. No request is sent.</p>
      </article>
    </div>
  )
}

function WindowControl({ value, onChange }: { value: WindowKey; onChange: (value: WindowKey) => void }) {
  const options: WindowKey[] = ['30', '90', '365']
  return (
    <div role="group" aria-label="Dataset window" className="inline-flex rounded-md border border-line bg-cream p-0.5">
      {options.map((option) => (
        <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)} className={value === option ? 'rounded bg-espresso px-2.5 py-1 text-xs text-cream' : 'rounded px-2.5 py-1 text-xs text-muted'}>
          {option} days
        </button>
      ))}
    </div>
  )
}

function GroupTable({ title, rows }: { title: string; rows: { name: string; revenue: number; units: number; lines: number }[] }) {
  return (
    <section className="rounded-lg border border-line bg-cream">
      <h2 className="px-3 pt-3 text-sm font-medium">{title}</h2>
      <DataTable columns={['Name', 'Amount', 'Units', 'Lines']} rows={rows.map((row) => [row.name, formatAmount(row.revenue), formatNumber(row.units), formatNumber(row.lines)])} />
    </section>
  )
}

function DataTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-left text-sm">
        <thead className="text-[11px] uppercase tracking-[0.12em] text-muted">
          <tr>{columns.map((column) => <th key={column} className="px-3 py-2 font-medium">{column}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={`${row[0]}-${index}`} className="border-t border-line">
              {row.map((cell, cellIndex) => <td key={`${columns[cellIndex]}-${cell}`} className="px-3 py-2 tabular-nums">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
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

function Setting({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
