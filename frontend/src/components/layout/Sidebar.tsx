import { X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { BrandIcon } from '@/components/brand/marks.tsx'
import { navigation } from '@/config/navigation.ts'
import { Button } from '@/components/ui/button.tsx'
import { useWorkspace } from '@/contexts/WorkspaceContext.tsx'
import { cn } from '@/lib/utils.ts'

const serviceIds = ['overview', 'orders', 'floor', 'kitchen', 'menu', 'pos']
const brandNav: Record<string, string> = {
  overview: 'analytics',
  floor: 'floor',
  kitchen: 'kitchen',
  orders: 'orders',
  menu: 'menu',
  pos: 'orders',
  inventory: 'inventory',
  staff: 'staff',
  analytics: 'analytics',
  reports: 'analytics',
  settings: 'settings',
}
const labels: Record<string, string> = {
  overview: 'Dashboard',
  floor: 'Tables',
  menu: 'Menu',
}

function itemLabel(id: string, label: string) {
  return labels[id] ?? label
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { workspace } = useWorkspace()
  const service = serviceIds.flatMap((id) => navigation.filter((item) => item.id === id))
  const rest = navigation.filter((item) => !serviceIds.includes(item.id))
  return (
    <>
      {open ? <button type="button" aria-label="Close navigation" className="fixed inset-0 z-30 bg-ink/30 lg:hidden" onClick={onClose} /> : null}
      <aside className={cn('fixed top-3 bottom-3 left-3 z-40 w-[220px] flex-col rounded-2xl border border-line bg-cream shadow-sm', open ? 'flex' : 'hidden lg:flex')}>
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-espresso text-[#FAF5F0]">
              <svg viewBox="0 0 32 32" className="size-5" aria-hidden>
                <path d="M10 13c1.4-2.6 1.2-4 .2-5.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M8.5 15.5h10.4v4.8a5.2 5.2 0 0 1-10.4 0v-4.8Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M18.9 17h2.2a2.2 2.2 0 0 1 0 4.4h-2.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <p className="text-[15px] font-semibold tracking-tight">CaféIQ</p>
          </div>
          <Button type="button" size="icon" variant="ghost" className="lg:hidden" aria-label="Close navigation" onClick={onClose}>
            <X className="size-4" />
          </Button>
        </div>
        <nav aria-label="Primary" className="flex-1 space-y-4 overflow-y-auto px-3 pb-3">
          <div>
            <p className="px-2.5 pb-1 text-[11px] text-muted">Menu</p>
            <div className="space-y-1">
              {service.map((item) => (
                <NavLink key={item.id} to={item.to} end={item.to === '/'} onClick={onClose} className={({ isActive }) => cn('flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium', isActive ? 'bg-clay-soft text-espresso' : 'text-ink/80 hover:bg-canvas')}>
                  {brandNav[item.id] ? <BrandIcon name={brandNav[item.id]} className="brand-icon size-[22px]" /> : <item.icon className="brand-icon size-[22px] shrink-0" aria-hidden />}
                  <span>{itemLabel(item.id, item.label)}</span>
                </NavLink>
              ))}
            </div>
          </div>
          <div>
            <p className="px-2.5 pb-1 text-[11px] text-muted">Others</p>
            <div className="space-y-1">
              {rest.map((item) => (
                <NavLink key={item.id} to={item.to} end={item.to === '/'} onClick={onClose} className={({ isActive }) => cn('flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px]', isActive ? 'bg-clay-soft text-espresso' : 'text-ink/70 hover:bg-canvas')}>
                  {brandNav[item.id] ? <BrandIcon name={brandNav[item.id]} className="brand-icon size-[22px]" /> : <item.icon className="brand-icon size-[22px] shrink-0" aria-hidden />}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </nav>
        <div className="m-3 rounded-xl border border-line px-3 py-2.5">
          <p className="text-sm font-medium">{workspace.owner}</p>
          <p className="text-xs text-muted">{workspace.name}</p>
        </div>
      </aside>
    </>
  )
}
