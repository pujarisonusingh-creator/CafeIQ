import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { OrdersChart, ProductChart, RevenueChart } from '@/components/dashboard/Charts.tsx'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import { Card, CardBody, CardHeader } from '@/components/ui/card.tsx'
import { cafe } from '@/data/cafeDataset.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatDay, formatDelta, formatInr, formatNumber } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

export function OverviewPage() {
  useDocumentTitle('Overview')
  const recent = cafe.daily.slice(-30).map((row) => ({ label: formatDay(row.date), revenue: row.revenue, orders: row.orders }))
  const categoryMax = cafe.categories[0]?.revenue ?? 1
  const alerts = cafe.stock.filter((row) => row.status !== 'Healthy')
  const wasteQty = cafe.wasteRows.reduce((sum, row) => sum + row.quantity, 0)

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Overview"
        description={`${cafe.label}. ${cafe.dateMin} to ${cafe.dateMax}. ${formatNumber(cafe.completedCount)} completed orders.`}
      />
      <div className="rounded-lg border border-line bg-sage-soft px-4 py-3 text-sm leading-relaxed">
        Figures are calculated from the synthetic café files in <span className="font-medium">datasets/sample_cafe</span>. They are not a real café’s books. Collected total is the file’s <span className="font-medium">total_inr</span> on completed orders. Estimated gross profit is subtotal minus discount minus <span className="font-medium">estimated_unit_cost_inr</span>, so tax is not treated as profit.{' '}
        <Link className="font-medium underline decoration-line underline-offset-2" to="/menu">Menu</Link>
        {' and '}
        <Link className="font-medium underline decoration-line underline-offset-2" to="/pos">Point of Sale</Link>
        {' use the same menu file.'}
      </div>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label={`Collected ${formatDay(cafe.todayDate)}`} value={formatInr(cafe.today.revenue)} delta={cafe.revenueDelta} caption="vs the previous day" />
        <Kpi label="Orders that day" value={formatNumber(cafe.today.orders)} delta={cafe.ordersDelta} caption="vs the previous day" />
        <Kpi label="Average order" value={formatInr(cafe.today.aov)} delta={cafe.aovDelta} caption="collected total / orders" />
        <Kpi label="Estimated gross profit" value={formatInr(cafe.today.estimatedProfit)} delta={cafe.profitDelta} caption="before tax, estimated cost" />
      </section>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader title="Collected total" description="Last 30 dates in the sample. Each point is the sum of completed order totals." />
            <CardBody>
              <RevenueChart data={recent} />
            </CardBody>
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Orders" description="Completed orders on those same dates." />
              <CardBody className="pt-2">
                <OrdersChart data={recent.map((row) => ({ label: row.label, units: row.orders }))} name="Orders" />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Top products" description="Line totals from completed orders, full sample." />
              <CardBody className="pt-2">
                <ProductChart data={cafe.products.slice(0, 6).map((item) => ({ name: item.name, revenue: item.revenue }))} />
              </CardBody>
            </Card>
          </div>
          <Card>
            <CardHeader title="Category sales" description="Sum of line totals. A line total does not include the order-level discount." />
            <CardBody className="space-y-3">
              {cafe.categories.map((category) => (
                <div key={category.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span>{category.name}</span>
                    <span className="tabular-nums text-muted">{formatInr(category.revenue)} · {formatNumber(category.quantity)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-canvas">
                    <div className="h-1.5 rounded-full bg-clay" style={{ width: `${Math.max(4, (category.revenue / categoryMax) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader title="How the day is built" />
            <CardBody className="space-y-3 pt-2 text-sm">
              <p>{formatNumber(cafe.today.orders)} completed orders on {cafe.todayDate}. Average collected total {formatInr(cafe.today.aov)}.</p>
              <p>The full sample averages {formatNumber(cafe.period.orders / cafe.daily.length)} orders a day and {formatInr(cafe.period.revenue / cafe.daily.length)} collected. Those are counts from the file, not a target.</p>
              <p>{cafe.categories[0]?.name} leads category line sales at {formatInr(cafe.categories[0]?.revenue ?? 0)}.</p>
              <p>Waste log: {formatNumber(cafe.wasteRows.length)} rows. Quantity sum {wasteQty.toFixed(2)} across mixed units, so that sum is not one stock figure.</p>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Stock alerts" description="Opening stock minus recipe use on completed orders minus waste. No receipt file, so most balances are short." />
            <CardBody className="space-y-3 pt-2">
              {alerts.slice(0, 6).map((row) => (
                <div key={row.name} className="flex items-start justify-between gap-3 border-t border-line pt-3 text-sm first:border-t-0 first:pt-0">
                  <div>
                    <p className="font-medium">{row.name}</p>
                    <p className="text-xs text-muted">{row.onHand.toFixed(2)} {row.unit} · reorder {row.reorder}</p>
                  </div>
                  <Badge tone={row.status === 'Healthy' ? 'neutral' : 'warning'}>{row.status}</Badge>
                </div>
              ))}
              <Link to="/inventory" className="inline-block text-xs font-medium underline decoration-line underline-offset-2">Open inventory</Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Kpi({ label, value, delta, caption }: { label: string; value: string; delta: number | null; caption: string }) {
  const Icon = delta === null ? Minus : delta >= 0 ? ArrowUpRight : ArrowDownRight
  const tone = delta === null ? 'text-muted' : delta >= 0 ? 'text-ok' : 'text-danger'
  return (
    <article className="rounded-lg border border-line bg-cream px-3.5 py-3">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-2 text-[1.35rem] leading-none font-medium tracking-tight tabular-nums">{value}</p>
      <p className={cn('mt-2 flex items-center gap-1 text-xs', tone)}>
        <Icon className="size-3.5" aria-hidden />
        <span>{formatDelta(delta)}</span>
        <span className="text-muted">{caption}</span>
      </p>
    </article>
  )
}
