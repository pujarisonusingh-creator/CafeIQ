import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Workspace = {
  name: string
  owner: string
  phone: string
  email: string
  address: string
  type: string
  hours: string
  taxRate: number
  tables: number
}

const storageKey = 'cafeiq-workspace'

export const defaultWorkspace: Workspace = {
  name: 'Sienna Café',
  owner: 'Meera Iyer',
  phone: '98000 00001',
  email: 'owner@sienna.example.test',
  address: '14, 12th Main, Indiranagar, Bengaluru',
  type: 'Independent café',
  hours: '08:00–22:00',
  taxRate: 0.05,
  tables: 4,
}

type WorkspaceValue = { workspace: Workspace; save: (next: Workspace) => void; reset: () => void }

const WorkspaceContext = createContext<WorkspaceValue | null>(null)

function load(): Workspace {
  const saved = localStorage.getItem(storageKey)
  if (!saved) return defaultWorkspace
  try {
    return { ...defaultWorkspace, ...JSON.parse(saved) as Workspace }
  } catch {
    return defaultWorkspace
  }
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useState<Workspace>(load)

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(workspace))
  }, [workspace])

  const value = useMemo<WorkspaceValue>(() => ({
    workspace,
    save(next) { setWorkspace(next) },
    reset() { setWorkspace(defaultWorkspace) },
  }), [workspace])

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext)
  if (!value) throw new Error('useWorkspace must be used inside WorkspaceProvider')
  return value
}
