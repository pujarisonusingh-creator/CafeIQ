import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatInr, formatNumber } from '@/lib/format.ts'

const axisTick = { fontSize: 11, fill: '#8b919a' }
const tooltipStyle = {
  background: '#ffffff',
  border: '1px solid #eceff3',
  borderRadius: 8,
  fontSize: 12,
}

export function RevenueChart({ data }: { data: { label: string; revenue: number }[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#eceff3" />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} width={64} tickFormatter={(value) => formatInr(Number(value))} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatInr(Number(value ?? 0))} />
          <Area type="monotone" dataKey="revenue" name="Collected" stroke="#B6563B" fill="#F6E6DC" strokeWidth={1.75} />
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
          <CartesianGrid vertical={false} stroke="#eceff3" />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} width={32} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatNumber(Number(value ?? 0))} />
          <Bar dataKey={dataKey} name={name} fill="#B6563B" radius={[6, 6, 0, 0]} maxBarSize={28} />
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
            <span className="tabular-nums text-muted">{formatInr(row.revenue)}</span>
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
          <CartesianGrid vertical={false} stroke="#eceff3" />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} minTickGap={20} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} width={64} tickFormatter={(value) => formatInr(Number(value))} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => (value == null ? '—' : formatInr(Number(value)))} />
          <Line type="monotone" dataKey="actual" name="Actual" stroke="#B6563B" strokeWidth={1.75} dot={false} connectNulls={false} />
          <Line type="monotone" dataKey="projected" name="Projected" stroke="#f6b39a" strokeWidth={1.75} strokeDasharray="4 4" dot={false} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function ForecastCompareChart({
  data,
}: {
  data: { label: string; actual: number; weekday: number; line: number }[]
}) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#eceff3" />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} minTickGap={16} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} width={64} tickFormatter={(value) => formatInr(Number(value))} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatInr(Number(value ?? 0))} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="actual" name="Actual" stroke="#7C3224" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="weekday" name="Weekday average" stroke="#B6563B" strokeWidth={1.75} strokeDasharray="5 4" dot={false} />
          <Line type="monotone" dataKey="line" name="Straight line" stroke="#C57457" strokeWidth={1.75} strokeDasharray="2 4" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function ForwardChart({ data }: { data: { label: string; predicted: number }[] }) {
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#eceff3" />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} width={64} tickFormatter={(value) => formatInr(Number(value))} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatInr(Number(value ?? 0))} />
          <Line type="monotone" dataKey="predicted" name="Predicted" stroke="#7C3224" strokeWidth={2} dot={{ r: 3, fill: '#7C3224' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function WeekBars({ data }: { data: { label: string; revenue: number; highlight: boolean }[] }) {
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 18, right: 8, left: 0, bottom: 0 }}>
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatInr(Number(value ?? 0))} />
          <Bar dataKey="revenue" name="Collected" radius={[8, 8, 8, 8]} maxBarSize={36}>
            {data.map((row) => (
              <Cell key={row.label} fill={row.highlight ? '#B6563B' : '#F3E6DE'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
