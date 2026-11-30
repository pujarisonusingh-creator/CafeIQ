import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type ServiceType = 'Dine-in' | 'Takeaway' | 'Delivery'
export type TicketStatus = 'kitchen' | 'ready' | 'settled'

export type TicketLine = {
  itemId: string
  name: string
  size: string
  qty: number
  amount: number
  addons: string
}

export type Ticket = {
  id: string
  service: ServiceType
  tableId: string | null
  payment: string
  status: TicketStatus
  lines: TicketLine[]
  subtotal: number
  discount: number
  cgst: number
  sgst: number
  total: number
  at: string
}

type ShiftContextValue = {
  tickets: Ticket[]
  sendTicket: (ticket: Omit<Ticket, 'id' | 'status' | 'at'>) => void
  markReady: (id: string) => void
  settle: (id: string) => void
}

const ShiftContext = createContext<ShiftContextValue | null>(null)
const storageKey = 'cafeiq-shift'

export function ShiftProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const saved = sessionStorage.getItem(storageKey)
    if (!saved) return []
    try {
      return JSON.parse(saved) as Ticket[]
    } catch {
      return []
    }
  })

  useEffect(() => {
    sessionStorage.setItem(storageKey, JSON.stringify(tickets))
  }, [tickets])

  const value = useMemo<ShiftContextValue>(() => ({
    tickets,
    sendTicket(ticket) {
      const next: Ticket = {
        ...ticket,
        id: `KOT-${String(tickets.length + 41).padStart(3, '0')}`,
        status: 'kitchen',
        at: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      }
      setTickets((current) => [next, ...current])
    },
    markReady(id) {
      setTickets((current) => current.map((ticket) => (ticket.id === id && ticket.status === 'kitchen' ? { ...ticket, status: 'ready' } : ticket)))
    },
    settle(id) {
      setTickets((current) => current.map((ticket) => (ticket.id === id && ticket.status !== 'settled' ? { ...ticket, status: 'settled' } : ticket)))
    },
  }), [tickets])

  return <ShiftContext.Provider value={value}>{children}</ShiftContext.Provider>
}

export function useShift() {
  const value = useContext(ShiftContext)
  if (!value) throw new Error('useShift must be used inside ShiftProvider')
  return value
}
