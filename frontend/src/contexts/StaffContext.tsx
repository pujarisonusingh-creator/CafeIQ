import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type StaffMember = {
  id: string
  name: string
  role: string
  phone: string
  email: string
  joined: string
  status: 'Active' | 'On leave'
  salary: number
  salaryStatus: 'Paid' | 'Due'
  emergency: string
  inAt: string | null
  outAt: string | null
  leaveDays: number
}

const storageKey = 'cafeiq-staff'

const seed: StaffMember[] = [
  { id: 'EMP01', name: 'Meera Iyer', role: 'Owner', phone: '98000 00001', email: 'meera@sienna.example.test', joined: '2024-04-01', status: 'Active', salary: 0, salaryStatus: 'Paid', emergency: '', inAt: null, outAt: null, leaveDays: 0 },
  { id: 'EMP02', name: 'Arjun Rao', role: 'Barista', phone: '98000 00002', email: 'arjun@sienna.example.test', joined: '2025-01-12', status: 'Active', salary: 22000, salaryStatus: 'Due', emergency: '98000 10002', inAt: null, outAt: null, leaveDays: 1 },
  { id: 'EMP03', name: 'Kavya Nair', role: 'Barista', phone: '98000 00003', email: 'kavya@sienna.example.test', joined: '2025-06-02', status: 'Active', salary: 20000, salaryStatus: 'Paid', emergency: '', inAt: null, outAt: null, leaveDays: 0 },
  { id: 'EMP04', name: 'Imran Sheikh', role: 'Kitchen', phone: '98000 00004', email: 'imran@sienna.example.test', joined: '2025-03-18', status: 'Active', salary: 24000, salaryStatus: 'Due', emergency: '98000 10004', inAt: null, outAt: null, leaveDays: 2 },
  { id: 'EMP05', name: 'Diya Kapoor', role: 'Floor', phone: '98000 00005', email: 'diya@sienna.example.test', joined: '2025-08-09', status: 'Active', salary: 18000, salaryStatus: 'Paid', emergency: '', inAt: null, outAt: null, leaveDays: 0 },
]

type StaffValue = {
  staff: StaffMember[]
  save: (member: StaffMember) => void
  remove: (id: string) => void
  punch: (id: string) => void
  markPaid: (id: string) => void
}

const StaffContext = createContext<StaffValue | null>(null)

function load(): StaffMember[] {
  const saved = localStorage.getItem(storageKey)
  if (!saved) return seed
  try {
    const rows = JSON.parse(saved) as StaffMember[]
    return rows.length > 0 ? rows : seed
  } catch {
    return seed
  }
}

export function StaffProvider({ children }: { children: ReactNode }) {
  const [staff, setStaff] = useState<StaffMember[]>(load)
  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(staff)) }, [staff])

  const value = useMemo<StaffValue>(() => ({
    staff,
    save(member) {
      setStaff((current) => {
        const exists = current.some((row) => row.id === member.id)
        return exists ? current.map((row) => (row.id === member.id ? member : row)) : [member, ...current]
      })
    },
    remove(id) { setStaff((current) => current.filter((row) => row.id !== id)) },
    punch(id) {
      const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      setStaff((current) => current.map((row) => {
        if (row.id !== id) return row
        if (!row.inAt) return { ...row, inAt: now, outAt: null }
        if (!row.outAt) return { ...row, outAt: now }
        return { ...row, inAt: now, outAt: null }
      }))
    },
    markPaid(id) {
      setStaff((current) => current.map((row) => (row.id === id ? { ...row, salaryStatus: row.salaryStatus === 'Paid' ? 'Due' : 'Paid' } : row)))
    },
  }), [staff])

  return <StaffContext.Provider value={value}>{children}</StaffContext.Provider>
}

export function useStaff() {
  const value = useContext(StaffContext)
  if (!value) throw new Error('useStaff must be used inside StaffProvider')
  return value
}
