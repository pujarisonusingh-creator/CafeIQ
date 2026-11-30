export const floorPlan = [
  { id: 'T1', seats: 2, area: 'Window' },
  { id: 'T2', seats: 2, area: 'Window' },
  { id: 'T3', seats: 4, area: 'Room' },
  { id: 'T4', seats: 4, area: 'Room' },
  { id: 'Counter', seats: 1, area: 'Counter' },
] as const

export const tables = floorPlan
export type TableId = (typeof floorPlan)[number]['id']
