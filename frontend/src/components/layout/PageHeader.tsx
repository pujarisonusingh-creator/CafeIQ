import type { ReactNode } from 'react'
import { BotanicalDecoration, type BotanicalVariant } from '@/components/brand/BotanicalDecoration.tsx'

const decorFor: Record<string, BotanicalVariant> = {
  Floor: 'floral',
  Kitchen: 'branch',
  Orders: 'divider',
  Menu: 'floral',
  Inventory: 'beans',
  Staff: 'floral',
  Recipes: 'beans',
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description: string
  actions?: ReactNode
}) {
  const decor = decorFor[title]
  return (
    <header className="relative flex flex-col gap-3 overflow-hidden border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
      {decor ? <BotanicalDecoration variant={decor} hideOnMobile className="absolute top-0 right-0 opacity-80" /> : null}
      <div className="relative">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <ol className="flex items-center gap-1.5">
            <li>CaféIQ</li>
            <li aria-hidden="true">/</li>
            <li className="text-ink">{title}</li>
          </ol>
        </nav>
        <h1 className="mt-2 font-serif text-[1.7rem] leading-none tracking-tight text-ink">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
      </div>
      {actions ? <div className="relative flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}
