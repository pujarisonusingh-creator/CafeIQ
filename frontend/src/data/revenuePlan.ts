import { cafe } from '@/data/cafeDataset.ts'
import { holidayOn } from '@/data/indiaHolidays.ts'

export type DayKind = 'Weekday' | 'Weekend' | 'Holiday'

export type PlanInput = {
  year: number
  month: number
  days: number
  ordersPerDay: number
  category: string
  promotionPercent: number
  marketingInr: number
  planningInr: number
}

export type PlannedDay = {
  date: string
  label: string
  kind: DayKind
  holiday: string
  orders: number
  revenue: number
}

function dateOf(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function isoOf(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function bucketFor(iso: string) {
  const day = dateOf(iso).getDay()
  return day === 0 || day === 6 ? 'weekend' : 'weekday'
}

const buckets = {
  weekday: { revenue: 0, orders: 0, days: 0 },
  weekend: { revenue: 0, orders: 0, days: 0 },
}

for (const row of cafe.daily) {
  const bucket = buckets[bucketFor(row.date)]
  bucket.revenue += row.revenue
  bucket.orders += row.orders
  bucket.days += 1
}

function aov(kind: 'weekday' | 'weekend') {
  const bucket = buckets[kind]
  return bucket.orders === 0 ? 0 : bucket.revenue / bucket.orders
}

const categoryRevenue = cafe.categories.reduce((sum, row) => sum + row.revenue, 0)

export const planRates = {
  weekdayAov: aov('weekday'),
  weekendAov: aov('weekend'),
  weekdayOrders: buckets.weekday.days === 0 ? 0 : buckets.weekday.orders / buckets.weekday.days,
  weekendOrders: buckets.weekend.days === 0 ? 0 : buckets.weekend.orders / buckets.weekend.days,
  marginRate: cafe.period.revenue === 0 ? 0 : cafe.period.estimatedProfit / cafe.period.revenue,
  categories: cafe.categories.map((row) => ({
    name: row.name,
    share: categoryRevenue === 0 ? 0 : row.revenue / categoryRevenue,
  })),
}

export function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate()
}

export function defaultOrdersPerDay() {
  const weighted = planRates.weekdayOrders * 5 + planRates.weekendOrders * 2
  return Math.max(1, Math.round(weighted / 7))
}

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function monthLabel(month: number) {
  return monthNames[month - 1] ?? ''
}

export function buildPlan(input: PlanInput) {
  const limit = daysInMonth(input.year, input.month)
  const span = Math.min(limit, Math.max(1, Math.round(Number.isFinite(input.days) ? input.days : 1)))
  const ordersPerDay = Math.max(0, Number.isFinite(input.ordersPerDay) ? input.ordersPerDay : 0)
  const promotion = Math.min(80, Math.max(0, Number.isFinite(input.promotionPercent) ? input.promotionPercent : 0)) / 100
  const share = input.category === 'All'
    ? 1
    : planRates.categories.find((row) => row.name === input.category)?.share ?? 1
  const planned: PlannedDay[] = []

  for (let day = 1; day <= span; day += 1) {
    const date = isoOf(input.year, input.month, day)
    const holiday = holidayOn(date)
    const weekend = bucketFor(date) === 'weekend'
    const kind: DayKind = holiday ? 'Holiday' : weekend ? 'Weekend' : 'Weekday'
    const ticket = holiday || weekend ? planRates.weekendAov : planRates.weekdayAov
    const revenue = ordersPerDay * ticket * share
    planned.push({
      date,
      label: `${day} ${monthLabel(input.month).slice(0, 3)}`,
      kind,
      holiday,
      orders: ordersPerDay,
      revenue,
    })
  }

  const revenue = planned.reduce((sum, row) => sum + row.revenue, 0)
  const promotionLoss = revenue * promotion
  const collected = revenue - promotionLoss
  const ingredientProfit = collected * planRates.marginRate
  const marketing = Math.max(0, Number.isFinite(input.marketingInr) ? input.marketingInr : 0)
  const planning = Math.max(0, Number.isFinite(input.planningInr) ? input.planningInr : 0)
  const net = ingredientProfit - marketing - planning

  return {
    days: planned,
    span,
    monthDays: limit,
    revenue,
    promotionLoss,
    collected,
    ingredientProfit,
    marketing,
    planning,
    net,
    weekdayCount: planned.filter((row) => row.kind === 'Weekday').length,
    weekendCount: planned.filter((row) => row.kind === 'Weekend').length,
    holidayCount: planned.filter((row) => row.kind === 'Holiday').length,
    holidays: planned.filter((row) => row.holiday).map((row) => `${row.label}: ${row.holiday}`),
    share,
  }
}
