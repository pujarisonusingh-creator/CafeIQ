import ingredientsCsv from '../../../datasets/sample_cafe/ingredients.csv?raw'
import menuCsv from '../../../datasets/sample_cafe/menu_items.csv?raw'
import orderItemsCsv from '../../../datasets/sample_cafe/order_items.csv?raw'
import ordersCsv from '../../../datasets/sample_cafe/orders.csv?raw'
import recipesCsv from '../../../datasets/sample_cafe/recipes.csv?raw'
import suppliersCsv from '../../../datasets/sample_cafe/suppliers.csv?raw'
import wasteCsv from '../../../datasets/sample_cafe/waste_log.csv?raw'

export type MenuRow = {
  id: string
  name: string
  category: string
  price: number
  estimatedCost: number
  recipeTracked: boolean
}

export type RecipePart = { itemId: string; ingredient: string; quantity: number; unit: string }

export type StockRow = {
  name: string
  unit: string
  opening: number
  reorder: number
  unitCost: number
  supplier: string
  consumed: number
  waste: number
  onHand: number
  status: StockStatus
}

export type StockStatus = 'Healthy' | 'Low' | 'Critical' | 'Out of stock'

export type CafeOrder = {
  id: string
  at: string
  date: string
  hour: number
  weekday: string
  service: string
  payment: string
  status: string
  subtotal: number
  discount: number
  tax: number
  total: number
  lines: { itemId: string; name: string; quantity: number; unitPrice: number; lineTotal: number }[]
}

type DailyPoint = { date: string; orders: number; revenue: number; netSales: number; estimatedCost: number }

const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function parseCsv(text: string) {
  const lines = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/)
  const headers = lines[0]?.split(',') ?? []
  return lines.slice(1).filter((line) => line.length > 0).map((line) => {
    const cells = line.split(',')
    const row: Record<string, string> = {}
    headers.forEach((header, index) => {
      row[header] = cells[index] ?? ''
    })
    return row
  })
}

function num(value: string) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function dateOnly(value: string) {
  return value.slice(0, 10)
}

function weekdayOf(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return weekdayNames[new Date(year, month - 1, day).getDay()] ?? ''
}

function addDays(iso: string, days: number) {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function stockStatus(onHand: number, reorder: number): StockStatus {
  if (onHand <= 0) return 'Out of stock'
  if (onHand <= reorder * 0.5) return 'Critical'
  if (onHand <= reorder) return 'Low'
  return 'Healthy'
}

const menu: MenuRow[] = parseCsv(menuCsv).map((row) => ({
  id: row.item_id,
  name: row.item_name,
  category: row.category,
  price: num(row.selling_price_inr),
  estimatedCost: num(row.estimated_unit_cost_inr),
  recipeTracked: row.recipe_tracked === '1',
}))

const menuById = new Map(menu.map((item) => [item.id, item]))

const recipes: RecipePart[] = parseCsv(recipesCsv).map((row) => ({
  itemId: row.item_id,
  ingredient: row.ingredient_name,
  quantity: num(row.quantity_per_item),
  unit: row.unit,
}))

const suppliers = parseCsv(suppliersCsv).map((row) => ({
  name: row.supplier_name,
  contact: row.contact_person,
  phone: row.phone_demo,
  email: row.email_demo,
  categories: row.supplied_categories,
}))

const wasteRows = parseCsv(wasteCsv).map((row) => ({
  id: row.waste_id,
  date: row.date,
  ingredient: row.ingredient,
  quantity: num(row.quantity),
  unit: row.unit,
  reason: row.reason,
}))

const itemRows = parseCsv(orderItemsCsv)
const itemsByOrder = new Map<string, CafeOrder['lines']>()
for (const row of itemRows) {
  const line = {
    itemId: row.item_id,
    name: row.item_name,
    quantity: num(row.quantity),
    unitPrice: num(row.unit_price_inr),
    lineTotal: num(row.line_total_inr),
  }
  const existing = itemsByOrder.get(row.order_id)
  if (existing) existing.push(line)
  else itemsByOrder.set(row.order_id, [line])
}

const orders: CafeOrder[] = parseCsv(ordersCsv).map((row) => {
  const date = dateOnly(row.order_datetime)
  const hour = Number(row.order_datetime.slice(11, 13))
  return {
    id: row.order_id,
    at: row.order_datetime,
    date,
    hour: Number.isFinite(hour) ? hour : 0,
    weekday: weekdayOf(date),
    service: row.order_type,
    payment: row.payment_method,
    status: row.order_status,
    subtotal: num(row.subtotal_inr),
    discount: num(row.discount_inr),
    tax: num(row.tax_inr),
    total: num(row.total_inr),
    lines: itemsByOrder.get(row.order_id) ?? [],
  }
})

const completed = orders.filter((order) => order.status.toLowerCase() === 'completed')
const cancelled = orders.filter((order) => order.status.toLowerCase() !== 'completed')

const consumed = new Map<string, number>()
for (const order of completed) {
  for (const line of order.lines) {
    for (const part of recipes) {
      if (part.itemId !== line.itemId) continue
      consumed.set(part.ingredient, (consumed.get(part.ingredient) ?? 0) + part.quantity * line.quantity)
    }
  }
}

const wasteByIngredient = new Map<string, number>()
for (const row of wasteRows) {
  wasteByIngredient.set(row.ingredient, (wasteByIngredient.get(row.ingredient) ?? 0) + row.quantity)
}

const stock: StockRow[] = parseCsv(ingredientsCsv).map((row) => {
  const name = row.ingredient_name
  const opening = num(row.opening_stock)
  const used = consumed.get(name) ?? 0
  const waste = wasteByIngredient.get(name) ?? 0
  const onHand = opening - used - waste
  const reorder = num(row.reorder_level)
  return {
    name,
    unit: row.unit,
    opening,
    reorder,
    unitCost: num(row.purchase_unit_cost_inr),
    supplier: row.supplier,
    consumed: used,
    waste,
    onHand,
    status: stockStatus(onHand, reorder),
  }
})

function orderCost(order: CafeOrder) {
  return order.lines.reduce((sum, line) => sum + line.quantity * (menuById.get(line.itemId)?.estimatedCost ?? 0), 0)
}

function orderNet(order: CafeOrder) {
  return order.subtotal - order.discount
}

const dailyMap = new Map<string, DailyPoint>()
for (const order of completed) {
  const current = dailyMap.get(order.date) ?? { date: order.date, orders: 0, revenue: 0, netSales: 0, estimatedCost: 0 }
  current.orders += 1
  current.revenue += order.total
  current.netSales += orderNet(order)
  current.estimatedCost += orderCost(order)
  dailyMap.set(order.date, current)
}
const daily = [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date))

function sumWindow(rows: DailyPoint[]) {
  const revenue = rows.reduce((sum, row) => sum + row.revenue, 0)
  const netSales = rows.reduce((sum, row) => sum + row.netSales, 0)
  const estimatedCost = rows.reduce((sum, row) => sum + row.estimatedCost, 0)
  const orderCount = rows.reduce((sum, row) => sum + row.orders, 0)
  return {
    revenue,
    netSales,
    estimatedCost,
    estimatedProfit: netSales - estimatedCost,
    orders: orderCount,
    aov: orderCount === 0 ? 0 : revenue / orderCount,
  }
}

function delta(current: number, previous: number) {
  if (previous === 0) return null
  return ((current - previous) / previous) * 100
}

const latest = daily[daily.length - 1]
const previousDay = daily[daily.length - 2]
const today = sumWindow(latest ? [latest] : [])
const priorDay = sumWindow(previousDay ? [previousDay] : [])

const productQty = new Map<string, { quantity: number; revenue: number }>()
for (const order of completed) {
  for (const line of order.lines) {
    const current = productQty.get(line.itemId) ?? { quantity: 0, revenue: 0 }
    current.quantity += line.quantity
    current.revenue += line.lineTotal
    productQty.set(line.itemId, current)
  }
}

const products = menu.map((item) => {
  const sold = productQty.get(item.id) ?? { quantity: 0, revenue: 0 }
  const recipeCost = recipes.filter((part) => part.itemId === item.id).reduce((sum, part) => {
    const ingredient = stock.find((row) => row.name === part.ingredient)
    return sum + part.quantity * (ingredient?.unitCost ?? 0)
  }, 0)
  return {
    ...item,
    quantity: sold.quantity,
    revenue: sold.revenue,
    recipeCost,
    margin: item.price - item.estimatedCost,
  }
}).sort((a, b) => b.revenue - a.revenue)

const quantities = products.map((item) => item.quantity).sort((a, b) => a - b)
const margins = products.map((item) => item.margin).sort((a, b) => a - b)
const medianQuantity = quantities[Math.floor(quantities.length / 2)] ?? 0
const medianMargin = margins[Math.floor(margins.length / 2)] ?? 0

export type MenuClass = 'Star' | 'Plowhorse' | 'Puzzle' | 'Dog'

const engineering = products.map((item) => {
  const popular = item.quantity >= medianQuantity
  const profitable = item.margin >= medianMargin
  const classification: MenuClass = popular && profitable ? 'Star' : popular ? 'Plowhorse' : profitable ? 'Puzzle' : 'Dog'
  return { ...item, classification }
})

function groupSum(key: (order: CafeOrder) => string) {
  const map = new Map<string, { name: string; revenue: number; orders: number; quantity: number }>()
  for (const order of completed) {
    const name = key(order)
    const current = map.get(name) ?? { name, revenue: 0, orders: 0, quantity: 0 }
    current.revenue += order.total
    current.orders += 1
    current.quantity += order.lines.reduce((sum, line) => sum + line.quantity, 0)
    map.set(name, current)
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue)
}

const categories = new Map<string, { name: string; revenue: number; quantity: number }>()
for (const item of products) {
  const current = categories.get(item.category) ?? { name: item.category, revenue: 0, quantity: 0 }
  current.revenue += item.revenue
  current.quantity += item.quantity
  categories.set(item.category, current)
}

const hourly = Array.from({ length: 24 }, (_, hour) => ({ hour, orders: 0, revenue: 0 }))
for (const order of completed) {
  const bucket = hourly[order.hour]
  if (!bucket) continue
  bucket.orders += 1
  bucket.revenue += order.total
}

const holdoutDays = 14
const train = daily.slice(0, Math.max(0, daily.length - holdoutDays))
const holdout = daily.slice(-holdoutDays)

function weekdayMean(date: string) {
  const name = weekdayOf(date)
  const same = train.filter((row) => weekdayOf(row.date) === name)
  const source = same.length > 0 ? same : train
  if (source.length === 0) return 0
  return source.reduce((sum, row) => sum + row.revenue, 0) / source.length
}

function fitLine(rows: DailyPoint[]) {
  const n = rows.length
  if (n === 0) return { intercept: 0, slope: 0 }
  const xs = rows.map((_, index) => index)
  const meanX = xs.reduce((sum, value) => sum + value, 0) / n
  const meanY = rows.reduce((sum, row) => sum + row.revenue, 0) / n
  let num = 0
  let den = 0
  xs.forEach((x, index) => {
    num += (x - meanX) * (rows[index].revenue - meanY)
    den += (x - meanX) ** 2
  })
  const slope = den === 0 ? 0 : num / den
  return { intercept: meanY - slope * meanX, slope }
}

const line = fitLine(train)

function errors(predict: (row: DailyPoint, index: number) => number) {
  const pairs = holdout.map((row, index) => ({ actual: row.revenue, predicted: predict(row, index) }))
  const mae = pairs.reduce((sum, pair) => sum + Math.abs(pair.actual - pair.predicted), 0) / (pairs.length || 1)
  const mse = pairs.reduce((sum, pair) => sum + (pair.actual - pair.predicted) ** 2, 0) / (pairs.length || 1)
  const mean = pairs.reduce((sum, pair) => sum + pair.actual, 0) / (pairs.length || 1)
  const ssTot = pairs.reduce((sum, pair) => sum + (pair.actual - mean) ** 2, 0)
  const ssRes = pairs.reduce((sum, pair) => sum + (pair.actual - pair.predicted) ** 2, 0)
  return { pairs, mae, rmse: Math.sqrt(mse), r2: ssTot === 0 ? null : 1 - ssRes / ssTot }
}

const baselineEval = errors((row) => weekdayMean(row.date))
const linearEval = errors((_, index) => line.intercept + line.slope * (train.length + index))
const useLinear = linearEval.mae < baselineEval.mae
const chosen = useLinear ? linearEval : baselineEval
const lastDate = daily[daily.length - 1]?.date ?? '2026-11-30'
const forward = Array.from({ length: 7 }, (_, index) => {
  const date = addDays(lastDate, index + 1)
  const predicted = useLinear
    ? line.intercept + line.slope * (daily.length + index)
    : weekdayMean(date)
  return { date, predicted: Math.max(0, predicted) }
})

const positiveStockValue = stock.filter((row) => row.onHand > 0).reduce((sum, row) => sum + row.onHand * row.unitCost, 0)

export const cafe = {
  label: 'Synthetic demo dataset',
  files: 'orders.csv, order_items.csv, menu_items.csv, ingredients.csv, recipes.csv, suppliers.csv, waste_log.csv',
  dateMin: daily[0]?.date ?? '',
  dateMax: lastDate,
  orderCount: orders.length,
  completedCount: completed.length,
  cancelledCount: cancelled.length,
  menu,
  recipes,
  suppliers,
  stock,
  wasteRows,
  orders,
  completed,
  daily,
  products,
  engineering,
  medianQuantity,
  medianMargin,
  categories: [...categories.values()].sort((a, b) => b.revenue - a.revenue),
  payments: groupSum((order) => order.payment),
  services: groupSum((order) => order.service),
  weekdays: groupSum((order) => order.weekday),
  hourly: hourly.filter((row) => row.orders > 0),
  today,
  priorDay,
  todayDate: latest?.date ?? '',
  revenueDelta: delta(today.revenue, priorDay.revenue),
  ordersDelta: delta(today.orders, priorDay.orders),
  aovDelta: delta(today.aov, priorDay.aov),
  profitDelta: delta(today.estimatedProfit, priorDay.estimatedProfit),
  period: sumWindow(daily),
  positiveStockValue,
  forecast: {
    holdoutDays,
    trainDays: train.length,
    baseline: { name: 'Weekday average', ...baselineEval },
    linear: { name: 'Straight line', ...linearEval },
    chosenName: useLinear ? 'Straight line' : 'Weekday average',
    chosen,
    forward,
    holdoutChart: holdout.map((row, index) => ({
      date: row.date,
      actual: row.revenue,
      baseline: baselineEval.pairs[index]?.predicted ?? 0,
      linear: linearEval.pairs[index]?.predicted ?? 0,
    })),
  },
}

export function windowOf(days: number) {
  const current = daily.slice(-days)
  const previous = daily.slice(-days * 2, -days)
  const now = sumWindow(current)
  const before = sumWindow(previous)
  return {
    ...now,
    days: current.length,
    revenueDelta: previous.length === 0 ? null : delta(now.revenue, before.revenue),
    ordersDelta: previous.length === 0 ? null : delta(now.orders, before.orders),
  }
}

export function recipesFor(itemId: string) {
  return recipes.filter((part) => part.itemId === itemId)
}

export function findMenuItem(itemId: string) {
  return menuById.get(itemId)
}

export function datasetNotes() {
  const short = stock.filter((row) => row.status !== 'Healthy').slice(0, 3)
  return [
    {
      id: 'latest-day',
      to: '/',
      title: `${cafe.todayDate} is the latest day in the sample`,
      detail: `${cafe.today.orders} completed orders, collected total from the file.`,
    },
    ...short.map((row) => ({
      id: row.name,
      to: '/inventory',
      title: `${row.name} is ${row.status.toLowerCase()}`,
      detail: 'Opening stock minus completed-order recipes minus waste. The file has no goods receipts.',
    })),
  ]
}
