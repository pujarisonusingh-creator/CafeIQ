import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { OrdersChart, ProductChart, ProjectionChart, RevenueChart } from '@/components/dashboard/Charts.tsx'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import { Card, CardBody, CardHeader } from '@/components/ui/card.tsx'
import { SegmentedControl } from '@/components/ui/segmented-control.tsx'
import { csvSample, salesWindow, type Grain, type WindowKey } from '@/data/csvView.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatAmount, formatDay, formatDelta, formatNumber } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

export function OverviewPage() {
  useDocumentTitle('Overview')
  const [period, setPeriod] = useState<WindowKey>('90')
  const [grain, setGrain] = useState<Grain>('day')
  const model = useMemo(() => salesWindow(Number(period), grain), [period, grain])
  const categoryMax = csvSample.categories[0]?.revenue ?? 1
  const lowestStock = [...csvSample.products].sort((a, b) => a.lastInventory - b.lastInventory).slice(0, 5)
  const topStore = csvSample.stores[0]
  const topCategory = csvSample.categories[0]
  const categoryShare = topCategory ? (topCategory.revenue / csvSample.totals.revenue) * 100 : 0
  const forward7 = csvSample.baseline.forward.slice(0, 7).reduce((sum, row) => sum + row.predicted, 0)
  const projection = buildProjection()

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Overview"
        description={`${csvSample.dateMin} to ${csvSample.dateMax} · ${formatNumber(csvSample.rows)} lines in sales_data.csv.`}
        actions={
          <>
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
            <SegmentedControl
              label="Chart grain"
              value={grain}
              onChange={setGrain}
              options={[
                { value: 'day', label: 'Day' },
                { value: 'week', label: 'Week' },
                { value: 'month', label: 'Month' },
              ]}
            />
          </>
        }
      />

      <div className="rounded-lg border border-line bg-sage-soft px-4 py-3 text-sm leading-relaxed">
        Figures on this page are calculated from <span className="font-medium">sales_data.csv</span>. Amount = {csvSample.revenueFormula}. The file has no currency, so these are plain amounts. The café menu on{' '}
        <Link className="font-medium underline decoration-line underline-offset-2" to="/menu">Menu</Link> and{' '}
        <Link className="font-medium underline decoration-line underline-offset-2" to="/pos">Point of Sale</Link> is a separate sample catalog in INR.
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi label="Sales amount" value={formatAmount(model.revenue)} delta={model.revenueDelta} caption={`vs prior ${period} days`} />
        <Kpi label="Units sold" value={formatNumber(model.units)} delta={model.unitsDelta} caption={`vs prior ${period} days`} />
        <Kpi label="Sales lines" value={formatNumber(model.lines)} delta={model.linesDelta} caption={`vs prior ${period} days`} />
        <Kpi label="Average line amount" value={formatAmount(model.averageLine)} delta={model.averageDelta} caption={`vs prior ${period} days`} />
        <Kpi label="Demand column" value={formatNumber(model.demand)} delta={model.demandDelta} caption={`vs prior ${period} days`} note="Demand is its own column, not Units Sold." />
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader title="Sales amount" description="Every row in the selected dates. Week and month points are totals." />
            <CardBody>
              <RevenueChart data={model.series} />
            </CardBody>
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Units sold" description="Units Sold for the same window. Each date has 100 lines, so a line-count chart would be flat." />
              <CardBody className="pt-2">
                <OrdersChart data={model.series} />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Product amount" description="Full file, not the date window. A product id can appear in more than one category." />
              <CardBody className="pt-2">
                <ProductChart data={csvSample.products.slice(0, 6).map((product) => ({ name: `${product.id} · ${product.category}`, revenue: product.revenue }))} />
              </CardBody>
            </Card>
          </div>
          <Card>
            <CardHeader title="Amount by category" description="Full file." />
            <CardBody className="space-y-3">
              {csvSample.categories.map((category) => (
                <div key={category.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span>{category.name}</span>
                    <span className="tabular-nums text-muted">{formatAmount(category.revenue)} · {formatNumber(category.units)} units</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-canvas">
                    <div className="h-1.5 rounded-full bg-sage" style={{ width: `${Math.max(4, (category.revenue / categoryMax) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader title="What the file shows" />
            <CardBody className="space-y-3 pt-2 text-sm">
              <p>{topCategory?.name} is the largest category, {categoryShare.toFixed(1)}% of the file amount.</p>
              <p>
                The last 7 dates total {formatAmount(model.last7Amount)}
                {model.recentPace === null ? '.' : ` (${formatDelta(model.recentPace)} against the 7 dates before that).`}
              </p>
              <p>{topStore?.name} has the highest store amount, {formatAmount(topStore?.revenue ?? 0)}.</p>
              <p>
                A straight line fitted before the last {csvSample.baseline.holdoutDays} days has holdout R² {csvSample.baseline.r2}. MAE is {formatAmount(csvSample.baseline.mae)}. The line does not explain that holdout.
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Lowest closing inventory" description="Inventory Level on each product’s last date. The file has no reorder level." />
            <CardBody className="space-y-3 pt-2">
              {lowestStock.map((product) => (
                <div key={`${product.id}-${product.category}`} className="flex items-start justify-between gap-3 border-t border-line pt-3 text-sm first:border-t-0 first:pt-0">
                  <div>
                    <p className="font-medium">{product.id}</p>
                    <p className="text-xs text-muted">{product.category} · {product.lastDate}</p>
                  </div>
                  <Badge tone="warning">{formatNumber(product.lastInventory)}</Badge>
                </div>
              ))}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Baseline projection" description="Not a trained model. No interval is shown." />
            <CardBody className="pt-2">
              <p className="text-sm">Next 7 dates after the file: <span className="font-medium tabular-nums">{formatAmount(forward7)}</span></p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                This extension uses the full daily series. The MAE and R² above are from a separate line that was not shown the last {csvSample.baseline.holdoutDays} days.
              </p>
              <ProjectionChart data={projection} />
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

function buildProjection() {
  const recent = csvSample.daily.slice(-21)
  const points: { label: string; actual: number | null; projected: number | null }[] = recent.map((row) => ({
    label: formatDay(row.date),
    actual: row.revenue,
    projected: null,
  }))
  const last = points[points.length - 1]
  if (last) last.projected = last.actual
  for (const row of csvSample.baseline.forward.slice(0, 7)) {
    points.push({ label: formatDay(row.date), actual: null, projected: row.predicted })
  }
  return points
}

function Kpi({ label, value, delta, caption, note }: { label: string; value: string; delta: number | null; caption: string; note?: string }) {
  const Icon = delta === null ? Minus : delta >= 0 ? ArrowUpRight : ArrowDownRight
  const tone = delta === null ? 'text-muted' : delta >= 0 ? 'text-ok' : 'text-danger'
  return (
    <article className="rounded-lg border border-line bg-cream px-3.5 py-3">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-2 text-[1.35rem] leading-none font-medium tracking-tight tabular-nums">{value}</p>
      {note ? <p className="mt-2 text-xs text-muted">{note}</p> : null}
      <p className={cn('mt-2 flex items-center gap-1 text-xs', tone)}>
        <Icon className="size-3.5" aria-hidden />
        <span>{formatDelta(delta)}</span>
        <span className="text-muted">{caption}</span>
      </p>
    </article>
  )
}
