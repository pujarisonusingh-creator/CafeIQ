import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { MenuBoard } from '@/components/menu/MenuBoard.tsx'
import { catalog, catalogCategories } from '@/data/cafeCatalog.ts'
import { cafeProfile } from '@/data/cafeProfile.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { cn } from '@/lib/utils.ts'

export function MenuPage() {
  useDocumentTitle('Menu')
  const [category, setCategory] = useState('all')
  const items = useMemo(
    () => (category === 'all' ? catalog : catalog.filter((item) => item.category === category)),
    [category],
  )

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Menu"
        description={`${cafeProfile.name} sample board. Prices are INR defaults in cafeCatalog.ts. They are not read from sales_data.csv.`}
      />
      <div className="flex flex-wrap gap-2">
        {[{ id: 'all', name: 'All' }, ...catalogCategories].map((entry) => (
          <button
            key={entry.id}
            type="button"
            aria-pressed={category === (entry.id === 'all' ? 'all' : entry.name)}
            onClick={() => setCategory(entry.id === 'all' ? 'all' : entry.name)}
            className={cn('rounded-full border px-3 py-1 text-xs', (entry.id === 'all' ? category === 'all' : category === entry.name) ? 'border-ink bg-ink text-cream' : 'border-line bg-cream text-muted')}
          >
            {entry.name}
          </button>
        ))}
      </div>
      <div className="rounded-lg border border-line bg-clay-soft px-4 py-3 text-sm leading-relaxed">
        Size names, volumes, and prices live in one catalog so another café can replace them. This board is a layout for a specialty-coffee menu, not a copy of a chain menu.
      </div>
      <div className="rounded-lg border border-line bg-cream px-4 py-5 sm:px-6">
        <MenuBoard items={items} />
      </div>
    </div>
  )
}
