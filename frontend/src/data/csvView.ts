import raw from '@/data/csvSample.json'
import { formatAmount, formatDay } from '@/lib/format.ts'

export type CsvDaily = {
  date: string
  revenue: number
  units: number
  lines: number
  demand: number
}

export type CsvGroup = {
  name: string
  revenue: number
  units: number
  lines: number
  demand: number
}

export type CsvProduct = {
  id: string
  category: string
  revenue: number
  units: number
  lines: number
  avgPrice: number
  avgInventory: number
  lastInventory: number
  lastDate: string
  unitsOrdered: number
  demand: number
}

type CsvFile = {
  source: string
  rows: number
  dateMin: string
  dateMax: string
  revenueFormula: string
  totals: { revenue: number; units: number; lines: number; demand: number; unitsOrdered: number }
  daily: CsvDaily[]
  categories: CsvGroup[]
  regions: CsvGroup[]
  stores: CsvGroup[]
  weekdays: CsvGroup[]
  products: CsvProduct[]
  preview: {
    date: string
    store: string
    product: string
    category: string
    region: string
    inventory: number
    unitsSold: number
    unitsOrdered: number
    price: number
    discount: number
    revenue: number
    demand: number
  }[]
  baseline: {
    method: string
    holdoutDays: number
    mae: number
    rmse: number
    r2: number | null
    holdout: { date: string; actual: number; predicted: number }[]
    forward: { date: string; predicted: number }[]
  }
}

export const csvSample = raw as CsvFile

export type WindowKey = '30' | '90' | '365'
export type Grain = 'day' | 'week' | 'month'

function sum(rows: CsvDaily[], key: 'revenue' | 'units' | 'lines' | 'demand') {
  return rows.reduce((total, row) => total + row[key], 0)
}

function delta(current: number, previous: number) {
  if (previous === 0) return null
  return ((current - previous) / previous) * 100
}

function parseIso(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function startOfWeek(date: Date) {
  const copy = new Date(date)
  const shift = copy.getDay() === 0 ? 6 : copy.getDay() - 1
  copy.setDate(copy.getDate() - shift)
  return copy
}

export function salesWindow(days: number, grain: Grain) {
  const current = csvSample.daily.slice(-days)
  const previous = csvSample.daily.slice(-days * 2, -days)
  const revenue = sum(current, 'revenue')
  const priorRevenue = sum(previous, 'revenue')
  const units = sum(current, 'units')
  const lines = sum(current, 'lines')
  const demand = sum(current, 'demand')
  const buckets = new Map<string, { label: string; revenue: number; lines: number; units: number; sort: number }>()

  for (const row of current) {
    const date = parseIso(row.date)
    const keyDate = grain === 'day' ? date : grain === 'week' ? startOfWeek(date) : new Date(date.getFullYear(), date.getMonth(), 1)
    const key = grain === 'month'
      ? `${keyDate.getFullYear()}-${keyDate.getMonth()}`
      : `${keyDate.getFullYear()}-${keyDate.getMonth()}-${keyDate.getDate()}`
    const label = grain === 'month'
      ? keyDate.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
      : formatDay(`${keyDate.getFullYear()}-${String(keyDate.getMonth() + 1).padStart(2, '0')}-${String(keyDate.getDate()).padStart(2, '0')}`)
    const bucket = buckets.get(key) ?? { label, revenue: 0, lines: 0, units: 0, sort: keyDate.getTime() }
    bucket.revenue += row.revenue
    bucket.lines += row.lines
    bucket.units += row.units
    buckets.set(key, bucket)
  }

  const series = [...buckets.values()]
    .sort((a, b) => a.sort - b.sort)
    .map(({ label, revenue: amount, lines: count, units: sold }) => ({ label, revenue: amount, lines: count, units: sold }))

  const last7 = csvSample.daily.slice(-7)
  const prior7 = csvSample.daily.slice(-14, -7)
  const last7Amount = sum(last7, 'revenue')
  const prior7Amount = sum(prior7, 'revenue')

  return {
    current,
    revenue,
    units,
    lines,
    demand,
    averageLine: lines === 0 ? 0 : revenue / lines,
    revenueDelta: delta(revenue, priorRevenue),
    unitsDelta: delta(units, sum(previous, 'units')),
    linesDelta: delta(lines, sum(previous, 'lines')),
    demandDelta: delta(demand, sum(previous, 'demand')),
    averageDelta: delta(lines === 0 ? 0 : revenue / lines, sum(previous, 'lines') === 0 ? 0 : priorRevenue / sum(previous, 'lines')),
    series,
    recentPace: prior7Amount === 0 ? null : ((last7Amount - prior7Amount) / prior7Amount) * 100,
    last7Amount,
    prior7Amount,
  }
}

export function datasetNotes() {
  const lowest = [...csvSample.products].sort((a, b) => a.lastInventory - b.lastInventory).slice(0, 3)
  return [
    {
      id: 'baseline',
      title: `Holdout R² is ${csvSample.baseline.r2}`,
      detail: `MAE ${formatAmount(csvSample.baseline.mae)} on the last ${csvSample.baseline.holdoutDays} days. The straight line does not explain that period.`,
      to: '/forecasting',
    },
    ...lowest.map((product) => ({
      id: `${product.id}-${product.category}`,
      title: `${product.id} closed at ${product.lastInventory}`,
      detail: `${product.category} on ${product.lastDate}. The file has no reorder level.`,
      to: '/inventory',
    })),
  ]
}
