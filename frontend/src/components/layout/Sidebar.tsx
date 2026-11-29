import { X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { navigation } from '@/config/navigation.ts'
import { Button } from '@/components/ui/button.tsx'
import { cafeProfile } from '@/data/cafeProfile.ts'
import { cn } from '@/lib/utils.ts'

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-espresso/40 lg:hidden"
          onClick={onClose}
        />
      ) : null}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-[232px] flex-col bg-espresso',
          open ? 'flex' : 'hidden lg:flex',
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-md bg-clay">
              <svg viewBox="0 0 32 32" className="size-4" aria-hidden>
                <path d="M7 12h12v6.2a6 6 0 0 1-12 0V12Z" fill="#F4F0E8" />
                <path d="M19 14h2.6a2.4 2.4 0 0 1 0 4.8H19" fill="none" stroke="#F4F0E8" strokeWidth="1.8" />
              </svg>
            </span>
            <div>
              <p className="font-serif text-[15px] leading-none text-cream">CaféIQ</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#e4d2cc]">Operations</p>
            </div>
          </div>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="text-cream hover:bg-espresso-soft lg:hidden"
            aria-label="Close navigation"
            onClick={onClose}
          >
            <X className="size-4" />
          </Button>
        </div>
        <nav aria-label="Primary" className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
          {navigation.map((item) => (
            <NavLink
              key={item.id}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px]',
                  isActive
                    ? 'bg-espresso-soft text-cream shadow-[inset_2px_0_0_#c4624a]'
                    : 'text-[#f0e4df] hover:bg-espresso-soft hover:text-cream',
                )
              }
            >
              <item.icon className="size-4 shrink-0" aria-hidden />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 px-4 py-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#e4d2cc]">Sample profile</p>
          <p className="mt-1 text-sm text-cream">{cafeProfile.name}</p>
          <p className="text-xs text-[#e4d2cc]">Replace for each café</p>
        </div>
      </aside>
    </>
  )
}
