import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type ServiceType = 'Dine-in' | 'Takeaway' | 'Counter'
export type TicketStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled'

export type TicketLine = {
  itemId: string
  name: string
  size: string
  qty: number
  amount: number
  addons: string
  ready?: boolean
}

export type Ticket = {
  id: string
  service: ServiceType
  tableId: string | null
  payment: string
  status: TicketStatus
  notes: string
  lines: TicketLine[]
  subtotal: number
  discount: number
  cgst: number
  sgst: number
  total: number
  at: string
  createdAt: string
}

type ShiftContextValue = {
  tickets: Ticket[]
  sendTicket: (ticket: Omit<Ticket, 'id' | 'status' | 'at' | 'createdAt'>) => string
  advance: (id: string) => void
  complete: (id: string) => void
  cancel: (id: string) => void
  toggleLine: (id: string, index: number) => void
}

const ShiftContext = createContext<ShiftContextValue | null>(null)
const storageKey = 'cafeiq-shift'

const nextStatus: Partial<Record<TicketStatus, TicketStatus>> = {
  pending: 'preparing',
  preparing: 'ready',
  ready: 'completed',
}

function load(): Ticket[] {
  const saved = localStorage.getItem(storageKey) ?? sessionStorage.getItem(storageKey)
  if (!saved) return []
  try {
    const rows = JSON.parse(saved) as Array<Omit<Ticket, 'status'> & { status?: string }>
    return rows.map((ticket) => {
      const raw = ticket.status ?? 'pending'
      const status: TicketStatus = raw === 'kitchen' ? 'preparing' : raw === 'settled' ? 'completed' : raw === 'pending' || raw === 'preparing' || raw === 'ready' || raw === 'completed' || raw === 'cancelled' ? raw : 'pending'
      return { ...ticket, notes: ticket.notes ?? '', createdAt: ticket.createdAt ?? new Date().toISOString(), status }
    })
  } catch {
    return []
  }
}

export function ShiftProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>(load)

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(tickets))
  }, [tickets])

  const value = useMemo<ShiftContextValue>(() => ({
    tickets,
    sendTicket(ticket) {
      const stamp = new Date()
      const id = `CQ${stamp.getFullYear().toString().slice(2)}${String(stamp.getMonth() + 1).padStart(2, '0')}${String(stamp.getDate()).padStart(2, '0')}-${stamp.getTime().toString(36).toUpperCase()}`
      const next: Ticket = {
        ...ticket,
        id,
        status: 'pending',
        at: stamp.toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' }),
        createdAt: stamp.toISOString(),
      }
      setTickets((current) => [next, ...current])
      return id
    },
    advance(id) {
      setTickets((current) => current.map((ticket) => {
        if (ticket.id !== id) return ticket
        const status = nextStatus[ticket.status]
        return status ? { ...ticket, status } : ticket
      }))
    },
    complete(id) {
      setTickets((current) => current.map((ticket) => (
        ticket.id === id && ticket.status !== 'cancelled' ? { ...ticket, status: 'completed' } : ticket
      )))
    },
    cancel(id) {
      setTickets((current) => current.map((ticket) => (
        ticket.id === id && ticket.status !== 'completed' ? { ...ticket, status: 'cancelled' } : ticket
      )))
    },
    toggleLine(id, index) {
      setTickets((current) => current.map((ticket) => {
        if (ticket.id !== id) return ticket
        return {
          ...ticket,
          lines: ticket.lines.map((line, lineIndex) => (lineIndex === index ? { ...line, ready: !line.ready } : line)),
        }
      }))
    },
  }), [tickets])

  return <ShiftContext.Provider value={value}>{children}</ShiftContext.Provider>
}

export function useShift() {
  const value = useContext(ShiftContext)
  if (!value) throw new Error('useShift must be used inside ShiftProvider')
  return value
}

export function statusLabel(status: TicketStatus) {
  if (status === 'pending') return 'Pending'
  if (status === 'preparing') return 'Preparing'
  if (status === 'ready') return 'Ready'
  if (status === 'completed') return 'Completed'
  return 'Cancelled'
}
