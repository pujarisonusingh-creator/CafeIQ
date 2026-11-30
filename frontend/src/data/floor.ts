export const tables = [
  { id: 'T1', seats: 2, area: 'Window' },
  { id: 'T2', seats: 2, area: 'Window' },
  { id: 'T3', seats: 4, area: 'Window' },
  { id: 'T4', seats: 4, area: 'Floor' },
  { id: 'T5', seats: 4, area: 'Floor' },
  { id: 'T6', seats: 2, area: 'Counter' },
  { id: 'T7', seats: 2, area: 'Counter' },
  { id: 'T8', seats: 6, area: 'Floor' },
] as const

export type TableId = (typeof tables)[number]['id']
