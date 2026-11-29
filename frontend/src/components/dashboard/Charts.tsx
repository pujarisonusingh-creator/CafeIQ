import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatAmount, formatNumber } from '@/lib/format.ts'

const axisTick = { fontSize: 11, fill: '#7a655f' }
const tooltipStyle = {
  background: '#fbf9f5',
  border: '1px solid #e4ddd2',
  borderRadius: 8,
  fontSize: 12,
}

export function RevenueChart({ data }: { data: { label: string; revenue: number }[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#e4ddd2" />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} width={56} tickFormatter={(value) => formatAmount(Number(value))} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatAmount(Number(value ?? 0))} />
          <Area type="monotone" dataKey="revenue" name="Amount" stroke="#4a2c2a" fill="#e6eadf" strokeWidth={1.75} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function OrdersChart({
  data,
  dataKey = 'units',
  name = 'Units sold',
}: {
  data: { label: string; units: number; lines?: number }[]
  dataKey?: 'units' | 'lines'
  name?: string
}) {
  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#e4ddd2" />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} width={32} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatNumber(Number(value ?? 0))} />
          <Bar dataKey={dataKey} name={name} fill="#7d8f6f" radius={[3, 3, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function ProductChart({ data }: { data: { name: string; revenue: number }[] }) {
  const max = data.reduce((highest, row) => Math.max(highest, row.revenue), 0)
  return (
    <div className="space-y-3">
      {data.map((row) => (
        <div key={row.name}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span>{row.name}</span>
            <span className="tabular-nums text-muted">{formatAmount(row.revenue)}</span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-canvas">
            <div
              className="h-1.5 rounded-full bg-clay"
              style={{ width: `${max === 0 ? 0 : Math.max(4, (row.revenue / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ProjectionChart({
  data,
}: {
  data: { label: string; actual: number | null; projected: number | null }[]
}) {
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#e4ddd2" />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} minTickGap={20} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} width={56} tickFormatter={(value) => formatAmount(Number(value))} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => (value == null ? '—' : formatAmount(Number(value)))} />
          <Line type="monotone" dataKey="actual" name="Actual" stroke="#4a2c2a" strokeWidth={1.75} dot={false} connectNulls={false} />
          <Line type="monotone" dataKey="projected" name="Projected" stroke="#7d8f6f" strokeWidth={1.75} strokeDasharray="4 4" dot={false} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
