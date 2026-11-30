import { Bell, Menu, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.tsx'
import { Input } from '@/components/ui/input.tsx'
import { navigation } from '@/config/navigation.ts'
import { datasetNotes } from '@/data/cafeDataset.ts'

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const notifications = useMemo(() => datasetNotes(), [])
  const trimmed = query.trim().toLowerCase()
  const results = trimmed
    ? navigation.filter((item) =>
        `${item.label} ${item.description}`.toLowerCase().includes(trimmed),
      )
    : []

  function openPage(to: string) {
    setQuery('')
    void navigate(to)
  }

  return (
    <header className="app-topbar sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-cream px-4 sm:px-6">
      <Button type="button" size="icon" variant="ghost" className="lg:hidden" aria-label="Open navigation" onClick={onMenu}>
        <Menu className="size-4" />
      </Button>
      <div className="relative min-w-0 flex-1 max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && results[0]) openPage(results[0].to)
            if (event.key === 'Escape') setQuery('')
          }}
          placeholder="Search pages"
          aria-label="Search pages"
          className="pl-8"
        />
        {trimmed ? (
          <div className="absolute top-11 z-30 w-full rounded-lg border border-line bg-cream p-1 shadow-[0_16px_40px_rgba(42,33,28,0.08)]">
            {results.length === 0 ? (
              <p className="px-2.5 py-2 text-sm text-muted">No page matches “{query.trim()}”.</p>
            ) : (
              results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="flex w-full items-start gap-2 rounded-md px-2.5 py-2 text-left hover:bg-canvas"
                  onClick={() => openPage(item.to)}
                >
                  <item.icon className="mt-0.5 size-4 text-sage" aria-hidden />
                  <span>
                    <span className="block text-sm text-ink">{item.label}</span>
                    <span className="block text-xs text-muted">{item.ready ? 'Sample view' : `Planned for Phase ${item.phase}`}</span>
                  </span>
                </button>
              ))
            )}
          </div>
        ) : null}
      </div>
      <div className="ml-auto flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="icon" variant="ghost" aria-label={`Notifications, ${notifications.length} sample items`}>
              <span className="relative">
                <Bell className="size-4" />
                <span className="absolute -top-1.5 -right-2 rounded-full bg-espresso px-1 text-[10px] leading-4 text-cream">
                  {notifications.length}
                </span>
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-96 w-80 overflow-y-auto">
            <DropdownMenuLabel>From the café sample</DropdownMenuLabel>
            {notifications.map((item) => (
              <DropdownMenuItem key={item.id} onSelect={() => navigate(item.to)}>
                <span className="block text-sm text-ink">{item.title}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted">{item.detail}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" className="px-2" aria-label="Account menu">
              <span className="grid size-6 place-items-center rounded-full bg-espresso text-[11px] text-cream">G</span>
              <span className="hidden text-sm sm:inline">Guest</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Not signed in</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => navigate('/login')}>Sign in</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => navigate('/onboard')}>Add café</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => navigate('/settings')}>Café settings</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
