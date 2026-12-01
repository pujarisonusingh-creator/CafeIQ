import { useEffect, useState, type ReactNode } from 'react'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Input } from '@/components/ui/input.tsx'
import { BrandIcon, categoryIcon } from '@/components/brand/marks.tsx'
import { cafe, recipesFor } from '@/data/cafeDataset.ts'
import { recipeGuides, type RecipeGuide } from '@/data/recipeGuide.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr } from '@/lib/format.ts'
import { cn } from '@/lib/utils.ts'

const storageKey = 'cafeiq-recipes'

function loadGuides() {
  const saved = localStorage.getItem(storageKey)
  const overrides = new Map<string, RecipeGuide>()
  if (saved) {
    try {
      for (const guide of JSON.parse(saved) as RecipeGuide[]) overrides.set(guide.itemId, guide)
    } catch {
      overrides.clear()
    }
  }
  return cafe.menu.map((item) => overrides.get(item.id) ?? recipeGuides.find((guide) => guide.itemId === item.id) ?? {
    itemId: item.id, prepMinutes: 2, cookMinutes: 2, serving: '1', equipment: 'Counter', allergens: 'See ingredients', steps: ['Prepare to the café method.'],
  })
}

export function MenuPage() {
  useDocumentTitle('Menu')
  const [category, setCategory] = useState('all')
  const [guides, setGuides] = useState<RecipeGuide[]>(loadGuides)
  const [selected, setSelected] = useState(cafe.menu[0]?.id ?? '')
  const names = ['all', ...new Set(cafe.menu.map((item) => item.category))]
  const visible = cafe.menu.filter((item) => category === 'all' || item.category === category)
  const item = cafe.products.find((row) => row.id === selected) ?? cafe.menu.find((row) => row.id === selected)
  const guide = guides.find((row) => row.itemId === selected)
  const parts = recipesFor(selected)
  const cost = parts.reduce((sum, part) => {
    const ingredient = cafe.stock.find((row) => row.name === part.ingredient)
    return sum + part.quantity * (ingredient?.unitCost ?? 0)
  }, 0)
  const price = item && 'price' in item ? item.price : 0
  const profit = price - cost
  const foodCost = price === 0 ? 0 : (cost / price) * 100

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(guides))
  }, [guides])

  function update(patch: Partial<RecipeGuide>) {
    setGuides((current) => current.map((row) => (row.itemId === selected ? { ...row, ...patch } : row)))
  }

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Menu" description="Prices from the sample menu. Recipe cost uses ingredient purchase prices." />
      <div className="flex flex-wrap gap-2">
        {names.map((name) => (
          <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} className={cn('rounded-full border px-3 py-1 text-xs', category === name ? 'border-ink bg-ink text-cream' : 'border-line bg-cream text-muted')}>
            {name === 'all' ? 'All' : name}
          </button>
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <ul className="overflow-hidden rounded-2xl border border-line bg-cream shadow-sm">
          {visible.map((row) => (
            <li key={row.id}>
              <button type="button" onClick={() => setSelected(row.id)} className={cn('flex w-full items-center justify-between gap-3 border-t border-line px-3 py-2.5 text-left text-sm first:border-t-0', selected === row.id && 'bg-clay-soft')}>
                <span>{row.name}</span>
                <span className="tabular-nums text-muted">{formatInr(row.price)}</span>
              </button>
            </li>
          ))}
        </ul>
        {item && guide ? (
          <article className="rounded-2xl border border-line bg-cream p-4 shadow-sm">
            <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted"><BrandIcon name={categoryIcon(item.category)} className="size-4" />{item.category}</p>
            <h2 className="mt-1 font-serif text-2xl">{item.name}</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              <Metric label="Selling price" value={formatInr(price)} />
              <Metric label="Recipe cost" value={formatInr(cost)} />
              <Metric label="Gross profit" value={formatInr(profit)} />
              <Metric label="Food cost" value={`${foodCost.toFixed(0)}%`} />
              <Metric label="Prep" value={`${guide.prepMinutes} min`} />
              <Metric label="Cook" value={`${guide.cookMinutes} min`} />
            </dl>
            <h3 className="mt-5 text-sm font-medium">Ingredients</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {parts.map((part) => (
                <li key={part.ingredient} className="flex justify-between gap-3">
                  <span>{part.ingredient}</span>
                  <span className="tabular-nums text-muted">{part.quantity} {part.unit}</span>
                </li>
              ))}
            </ul>
            <h3 className="mt-5 text-sm font-medium">Method</h3>
            <ol className="mt-2 list-decimal space-y-1 pl-4 text-sm">
              {guide.steps.filter(Boolean).map((step) => <li key={step}>{step}</li>)}
            </ol>
            <p className="mt-4 text-sm"><span className="text-muted">Serving</span> {guide.serving}</p>
            <p className="mt-1 text-sm"><span className="text-muted">Equipment</span> {guide.equipment}</p>
            <p className="mt-1 text-sm"><span className="text-muted">Allergens</span> {guide.allergens}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Field label="Prep minutes"><Input type="number" min={0} value={guide.prepMinutes} onChange={(event) => update({ prepMinutes: Number(event.target.value) })} /></Field>
              <Field label="Cook minutes"><Input type="number" min={0} value={guide.cookMinutes} onChange={(event) => update({ cookMinutes: Number(event.target.value) })} /></Field>
              <Field label="Serving"><Input value={guide.serving} onChange={(event) => update({ serving: event.target.value })} /></Field>
              <Field label="Equipment"><Input value={guide.equipment} onChange={(event) => update({ equipment: event.target.value })} /></Field>
              <Field label="Allergens"><Input value={guide.allergens} onChange={(event) => update({ allergens: event.target.value })} /></Field>
            </div>
            <label className="mt-3 block text-xs text-muted">Steps, one per line</label>
            <textarea value={guide.steps.join('\n')} onChange={(event) => update({ steps: event.target.value.split('\n') })} className="mt-1 min-h-28 w-full rounded-md border border-line bg-cream px-3 py-2 text-sm" />
            <p className="mt-3 text-xs text-muted">Edits stay in this browser. Ingredient prices still come from the sample file, so the cost above changes only if those prices change.</p>
          </article>
        ) : null}
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-canvas px-3 py-2">
      <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-1 font-medium tabular-nums">{value}</p>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-xs text-muted">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  )
}
