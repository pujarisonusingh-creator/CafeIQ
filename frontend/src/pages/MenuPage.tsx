import { useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { MenuBoard } from '@/components/menu/MenuBoard.tsx'
import { cafe } from '@/data/cafeDataset.ts'
import { cafeProfile } from '@/data/cafeProfile.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { cn } from '@/lib/utils.ts'

export function MenuPage() {
  useDocumentTitle('Menu')
  const [category, setCategory] = useState('all')
  const names = ['all', ...new Set(cafe.menu.map((item) => item.category))]

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Menu"
        description={`${cafeProfile.name}. ${cafe.menu.length} items from menu_items.csv. Prices and estimated costs are the file’s INR columns.`}
      />
      <div className="flex flex-wrap gap-2">
        {names.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
            className={cn('rounded-full border px-3 py-1 text-xs', category === name ? 'border-ink bg-ink text-cream' : 'border-line bg-cream text-muted')}
          >
            {name === 'all' ? 'All' : name}
          </button>
        ))}
      </div>
      <div className="rounded-lg border border-line bg-cream px-4 py-5 sm:px-6">
        <MenuBoard category={category} />
      </div>
    </div>
  )
}
