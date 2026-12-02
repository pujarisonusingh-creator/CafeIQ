import { ArrowUpRight } from 'lucide-react'
import { BotanicalDecoration } from '@/components/brand/BotanicalDecoration.tsx'
import { BrandIcon, categoryIcon } from '@/components/brand/marks.tsx'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ForecastCompareChart, ForwardChart, WeekBars } from '@/components/dashboard/Charts.tsx'
import { OrderDialog, type OrderDetail } from '@/components/orders/OrderDialog.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import { Button } from '@/components/ui/button.tsx'
import { statusLabel, useShift } from '@/contexts/ShiftContext.tsx'
import { useStock } from '@/contexts/StockContext.tsx'
import { useWorkspace } from '@/contexts/WorkspaceContext.tsx'
import { cafe, type CafeOrder } from '@/data/cafeDataset.ts'
import { floorPlan } from '@/data/floor.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatDay, formatDecimal, formatInr, formatNumber } from '@/lib/format.ts'

export function OverviewPage() {
  useDocumentTitle('Dashboard')
  const { workspace } = useWorkspace()
  const { tickets, cancel, complete } = useShift()
  const { deductSettledTicket } = useStock()
  const [detail, setDetail] = useState<OrderDetail | null>(null)
  const [showPrediction, setShowPrediction] = useState(false)
  const open = tickets.filter((ticket) => ticket.status !== 'completed' && ticket.status !== 'cancelled')
  const pending = open.filter((ticket) => ticket.status === 'pending').length
  const preparing = open.filter((ticket) => ticket.status === 'preparing' || ticket.status === 'ready').length
  const occupied = new Set(open.map((ticket) => ticket.tableId).filter(Boolean))
  const tables = floorPlan.filter((table) => table.id === 'Counter' || Number(String(table.id).slice(1)) <= workspace.tables)
  const available = tables.filter((table) => !occupied.has(table.id)).length
  const week = cafe.daily.slice(-7)
  const weekOrders = week.reduce((sum, day) => sum + day.orders, 0)
  const weekRevenue = week.reduce((sum, day) => sum + day.revenue, 0)
  const bars = week.map((day, index) => ({
    label: shortDay(day.date),
    revenue: day.revenue,
    highlight: index === week.length - 1,
  }))
  const activity = [...tickets.slice(0, 3).map((ticket) => ({ id: ticket.id, title: statusLabel(ticket.status), meta: `${ticket.service}${ticket.tableId ? ` · ${ticket.tableId}` : ''}`, total: ticket.total, tone: ticket.status === 'completed' ? 'sage' as const : 'warning' as const, detail: fromTicket(ticket) })),
    ...cafe.completed.slice(-4).reverse().map((order) => ({ id: order.id, title: 'Completed', meta: `${order.service} · ${order.payment}`, total: order.total, tone: 'sage' as const, detail: fromOrder(order) }))]
  const dishes = cafe.products.slice(0, 5)

  function settle() {
    if (!detail?.ticket) return
    deductSettledTicket(detail.ticket)
    complete(detail.ticket.id)
    setDetail(null)
  }

  return (
    <div className="min-w-0 space-y-4">
      <header className="relative overflow-hidden">
        <BotanicalDecoration variant="branch" hideOnMobile className="absolute top-0 right-0 opacity-90" />
        <h1 className="font-serif text-2xl tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted">{workspace.name}</p>
        <div className="mt-3">
          <Button type="button" variant="primary" aria-expanded={showPrediction} onClick={() => setShowPrediction((open) => !open)}>
            {showPrediction ? 'Hide prediction' : 'See prediction'}
          </Button>
        </div>
        {showPrediction ? <PredictionPanel /> : null}
        <BotanicalDecoration variant="divider" className="mt-3" />
      </header>
      <section className="grid gap-3 lg:grid-cols-3">
        <Stat to="/orders" label="Pending orders" value={formatNumber(pending)} note={pending === 0 ? 'None waiting' : 'Waiting to start'} />
        <Stat to="/kitchen" label="Orders in progress" value={formatNumber(preparing)} note="Preparing or ready" />
        <Stat to="/floor" label="Available tables" value={`${available}/${tables.length}`} note="Open seats, including the counter" />
      </section>
      <section className="grid items-start gap-3 xl:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.8fr)]">
        <article className="rounded-2xl border border-line bg-cream p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">Collected total</h2>
              <p className="text-xs text-muted">Last 7 dates in the sample</p>
            </div>
            <p className="text-sm font-medium tabular-nums">{formatInr(weekRevenue)}</p>
          </div>
          <WeekBars data={bars} />
        </article>
        <article className="rounded-2xl border border-line bg-cream p-4 shadow-sm">
          <h2 className="font-semibold">This week</h2>
          <div className="mt-3 space-y-2">
            <Mini to="/orders" label="Orders" value={formatNumber(weekOrders)} />
            <Mini to="/orders" label="Collected" value={formatInr(weekRevenue)} />
            <Mini to="/orders" label="Average order" value={formatInr(weekOrders ? weekRevenue / weekOrders : 0)} />
          </div>
        </article>
      </section>
      <section className="grid items-start gap-3 lg:grid-cols-2">
        <article className="rounded-2xl border border-line bg-cream p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent orders</h2>
            <Link to="/orders" className="text-muted hover:text-ink" aria-label="Open orders"><ArrowUpRight className="size-4" /></Link>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {activity.slice(0, 5).map((row) => (
              <li key={`${row.id}-${row.meta}`}>
                <button type="button" onClick={() => setDetail(row.detail)} className="flex w-full items-center gap-3 py-3 text-left">
                  <DishMark category="Coffee" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{row.title}</span>
                    <span className="block truncate text-xs text-muted">{formatInr(row.total)} · {row.id}</span>
                  </span>
                  <Badge tone={row.tone}>{row.title}</Badge>
                </button>
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-2xl border border-line bg-cream p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Top drinks and dishes</h2>
            <Link to="/menu" className="text-xs text-muted">Full sample</Link>
          </div>
          <ul className="mt-3 space-y-3">
            {dishes.map((dish) => (
              <li key={dish.id} className="flex items-center gap-3">
                <DishMark category={dish.category} />
                <span className="min-w-0 flex-1 text-sm">{dish.name}</span>
                <span className="text-sm font-medium tabular-nums">{formatNumber(dish.quantity)}</span>
                <span className="w-12 text-xs text-muted">sold</span>
              </li>
            ))}
          </ul>
        </article>
      </section>
      {detail ? (
        <OrderDialog
          order={detail}
          onClose={() => setDetail(null)}
          onCancel={detail.live ? () => { cancel(detail.id); setDetail(null) } : undefined}
          onSettle={detail.live ? settle : undefined}
        />
      ) : null}
    </div>
  )
}

function PredictionPanel() {
  const model = cafe.forecast
  const holdout = model.holdoutChart.map((row) => ({
    label: formatDay(row.date),
    actual: row.actual,
    weekday: row.baseline,
    line: row.linear,
  }))
  const forward = model.forward.map((row) => ({
    label: formatDay(row.date),
    predicted: row.predicted,
  }))
  const r2 = model.chosen.r2 === null ? 'unavailable' : formatDecimal(model.chosen.r2, 3)

  return (
    <div className="mt-4 space-y-4 rounded-2xl border border-line bg-cream p-4 shadow-sm">
      <div>
        <h2 className="font-semibold">Daily revenue prediction</h2>
        <p className="mt-1 text-sm text-muted">Sample café orders only. The last {model.holdoutDays} days were hidden. The earlier {model.trainDays} days were used to build the guess.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Score title="Weekday average" mae={model.baseline.mae} rmse={model.baseline.rmse} r2={model.baseline.r2} chosen={model.chosenName === 'Weekday average'} />
        <Score title="Straight line" mae={model.linear.mae} rmse={model.linear.rmse} r2={model.linear.r2} chosen={model.chosenName === 'Straight line'} />
      </div>
      <div>
        <h3 className="text-sm font-medium">Hidden days: actual total and both guesses</h3>
        <ForecastCompareChart data={holdout} />
      </div>
      <p className="text-sm leading-relaxed text-muted">
        Each rule guessed the collected total for every hidden day. MAE is the typical miss in rupees. The weekday average missed by {formatInr(model.baseline.mae)}. The straight line missed by {formatInr(model.linear.mae)}. The smaller miss is the {model.chosenName}, so that rule is the one kept. Its holdout R² is {r2}. The series is {cafe.daily.length} days long, so a larger model is not used: a new rule belongs here only if its miss on these same {model.holdoutDays} days is smaller than {formatInr(model.chosen.mae)}.
      </p>
      <div>
        <h3 className="text-sm font-medium">Next 7 days after {cafe.dateMax}, using the {model.chosenName}</h3>
        <ForwardChart data={forward} />
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {model.forward.map((row) => (
            <li key={row.date} className="flex justify-between rounded-xl bg-canvas px-3 py-2 text-sm">
              <span>{formatDay(row.date)}</span>
              <span className="font-medium tabular-nums">{formatInr(row.predicted)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Score({ title, mae, rmse, r2, chosen }: { title: string; mae: number; rmse: number; r2: number | null; chosen: boolean }) {
  return (
    <div className={`rounded-xl px-3 py-3 ${chosen ? 'bg-clay-soft' : 'bg-canvas'}`}>
      <p className="text-sm font-medium">{title}{chosen ? ' · kept' : ''}</p>
      <dl className="mt-2 space-y-1 text-sm">
        <div className="flex justify-between gap-3"><dt className="text-muted">MAE</dt><dd className="tabular-nums">{formatInr(mae)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted">RMSE</dt><dd className="tabular-nums">{formatInr(rmse)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted">R²</dt><dd className="tabular-nums">{r2 === null ? 'Unavailable' : formatDecimal(r2, 3)}</dd></div>
      </dl>
    </div>
  )
}

function Stat({ to, label, value, note }: { to: string; label: string; value: string; note: string }) {
  return (
    <Link to={to} className="rounded-2xl border border-line bg-cream p-4 shadow-sm transition-colors hover:border-espresso/40">
      <span className="flex items-center justify-between text-sm text-muted">{label}<ArrowUpRight className="size-4" /></span>
      <span className="mt-3 block text-3xl font-semibold tracking-tight tabular-nums">{value}</span>
      <span className="mt-1 block text-xs text-muted">{note}</span>
    </Link>
  )
}

function Mini({ to, label, value }: { to: string; label: string; value: string }) {
  return (
    <Link to={to} className="flex items-center justify-between rounded-xl bg-canvas px-3 py-3 text-sm hover:bg-clay-soft">
      <span>{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </Link>
  )
}

function DishMark({ category }: { category: string }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-clay-soft text-espresso">
      <BrandIcon name={categoryIcon(category)} className="size-4" />
    </span>
  )
}

function shortDay(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', { weekday: 'short' })
}

function fromOrder(order: CafeOrder): OrderDetail {
  return {
    id: order.id,
    at: order.at,
    service: order.service,
    tableId: null,
    payment: order.payment,
    status: 'Completed',
    lines: order.lines.map((line) => ({ name: line.name, qty: line.quantity, amount: line.lineTotal, itemId: line.itemId })),
    subtotal: order.subtotal,
    discount: order.discount,
    tax: order.tax,
    total: order.total,
    live: false,
  }
}

function fromTicket(ticket: ReturnType<typeof useShift>['tickets'][number]): OrderDetail {
  return {
    id: ticket.id,
    at: ticket.at,
    service: ticket.service,
    tableId: ticket.tableId,
    payment: ticket.payment,
    status: statusLabel(ticket.status),
    lines: ticket.lines.map((line) => ({ name: line.name, qty: line.qty, amount: line.amount, itemId: line.itemId })),
    subtotal: ticket.subtotal,
    discount: ticket.discount,
    tax: ticket.cgst + ticket.sgst,
    total: ticket.total,
    live: ticket.status !== 'completed' && ticket.status !== 'cancelled',
    ticket,
  }
}
