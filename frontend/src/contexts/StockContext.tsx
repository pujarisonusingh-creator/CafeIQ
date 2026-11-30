import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { cafe, recipesFor, type StockStatus } from '@/data/cafeDataset.ts'
import type { Ticket } from '@/contexts/ShiftContext.tsx'

export type PoStatus = 'Draft' | 'Pending' | 'Ordered' | 'Partially Received' | 'Received'

export type PurchaseOrder = {
  id: string
  ingredient: string
  quantity: number
  unit: string
  supplier: string
  reason: string
  status: PoStatus
  applied: number
}

type Movement = { key: string; ingredient: string; quantity: number; note: string }

type StockContextValue = {
  purchases: PurchaseOrder[]
  movements: Movement[]
  onHand: (name: string) => number
  statusOf: (name: string) => StockStatus
  createPurchase: (ingredient: string) => void
  setPurchaseStatus: (id: string, status: PoStatus) => void
  deductSettledTicket: (ticket: Ticket) => void
}

const StockContext = createContext<StockContextValue | null>(null)
const storageKey = 'cafeiq-stock'

function loadState(): { purchases: PurchaseOrder[]; movements: Movement[] } {
  const saved = sessionStorage.getItem(storageKey)
  if (!saved) return { purchases: [], movements: [] }
  try {
    return JSON.parse(saved) as { purchases: PurchaseOrder[]; movements: Movement[] }
  } catch {
    return { purchases: [], movements: [] }
  }
}

function statusFor(onHand: number, reorder: number): StockStatus {
  if (onHand <= 0) return 'Out of stock'
  if (onHand <= reorder * 0.5) return 'Critical'
  if (onHand <= reorder) return 'Low'
  return 'Healthy'
}

function receivedQty(status: PoStatus, quantity: number) {
  if (status === 'Received') return quantity
  if (status === 'Partially Received') return quantity / 2
  return 0
}

export function StockProvider({ children }: { children: ReactNode }) {
  const [purchases, setPurchases] = useState<PurchaseOrder[]>(() => loadState().purchases)
  const [movements, setMovements] = useState<Movement[]>(() => loadState().movements)

  useEffect(() => {
    sessionStorage.setItem(storageKey, JSON.stringify({ purchases, movements }))
  }, [purchases, movements])

  const value = useMemo<StockContextValue>(() => ({
    purchases,
    movements,
    onHand(name) {
      const base = cafe.stock.find((row) => row.name === name)?.onHand ?? 0
      const extra = movements.filter((row) => row.ingredient === name).reduce((sum, row) => sum + row.quantity, 0)
      return base + extra
    },
    statusOf(name) {
      const row = cafe.stock.find((item) => item.name === name)
      const base = row?.onHand ?? 0
      const extra = movements.filter((item) => item.ingredient === name).reduce((sum, item) => sum + item.quantity, 0)
      return statusFor(base + extra, row?.reorder ?? 0)
    },
    createPurchase(ingredient) {
      const row = cafe.stock.find((item) => item.name === ingredient)
      if (!row) return
      const onHand = row.onHand + movements.filter((item) => item.ingredient === ingredient).reduce((sum, item) => sum + item.quantity, 0)
      const quantity = Math.max(row.reorder, row.reorder * 2 - onHand)
      const next: PurchaseOrder = {
        id: `PO-${String(purchases.length + 1).padStart(3, '0')}`,
        ingredient,
        quantity: Math.round(quantity * 100) / 100,
        unit: row.unit,
        supplier: row.supplier,
        reason: `${row.name} is at ${onHand.toFixed(2)} ${row.unit} after completed orders and waste. Reorder level is ${row.reorder} ${row.unit}. The sample file has no goods receipts.`,
        status: 'Draft',
        applied: 0,
      }
      setPurchases((current) => [next, ...current])
    },
    setPurchaseStatus(id, status) {
      const order = purchases.find((item) => item.id === id)
      if (!order) return
      const target = receivedQty(status, order.quantity)
      setMovements((rows) => {
        const applied = rows.filter((row) => row.key.startsWith(`po:${id}:`)).reduce((sum, row) => sum + row.quantity, 0)
        const delta = target - applied
        if (delta === 0) return rows
        return [...rows, { key: `po:${id}:${status}:${rows.length}`, ingredient: order.ingredient, quantity: delta, note: `${id} ${status}` }]
      })
      setPurchases((current) => current.map((item) => (item.id === id ? { ...item, status, applied: target } : item)))
    },
    deductSettledTicket(ticket) {
      const prefix = `sale:${ticket.id}:`
      if (movements.some((row) => row.key.startsWith(prefix))) return
      const next: Movement[] = []
      for (const line of ticket.lines) {
        if (!line.itemId) continue
        for (const part of recipesFor(line.itemId)) {
          const key = `${prefix}${part.ingredient}`
          const existing = next.find((row) => row.key === key)
          const quantity = -(part.quantity * line.qty)
          if (existing) existing.quantity += quantity
          else next.push({ key, ingredient: part.ingredient, quantity, note: `${ticket.id} settled` })
        }
      }
      if (next.length > 0) setMovements((rows) => [...rows, ...next])
    },
  }), [movements, purchases])

  return <StockContext.Provider value={value}>{children}</StockContext.Provider>
}

export function useStock() {
  const value = useContext(StockContext)
  if (!value) throw new Error('useStock must be used inside StockProvider')
  return value
}
