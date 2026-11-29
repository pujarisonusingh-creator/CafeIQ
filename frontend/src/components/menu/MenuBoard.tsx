import { catalogCategories, itemsIn, type CatalogItem } from '@/data/cafeCatalog.ts'
import { menuSizes, type MenuSizeId } from '@/data/cafeProfile.ts'
import { formatInr } from '@/lib/format.ts'

const sizeLabel = new Map(menuSizes.map((size) => [size.id, size]))

export function MenuBoard({ items = null }: { items?: CatalogItem[] | null }) {
  const categories = catalogCategories
    .map((category) => ({
      ...category,
      items: (items ?? itemsIn(category.name)).filter((item) => item.category === category.name),
    }))
    .filter((category) => category.items.length > 0)

  return (
    <div className="space-y-8">
      {categories.map((category) => (
        <section key={category.id}>
          <div className="flex items-end justify-between gap-3 border-b border-ink/15 pb-2">
            <h2 className="font-serif text-xl tracking-tight text-ink">{category.name}</h2>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-[11px] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="py-2 font-medium">Item</th>
                  {category.sizes.map((sizeId) => (
                    <th key={sizeId} className="py-2 text-right font-medium">
                      {sizeId === 'each' ? 'Price' : sizeHeading(sizeId)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {category.items.map((item) => (
                  <tr key={item.id} className="border-t border-line">
                    <td className="py-3 pr-4">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted">{item.detail}</p>
                    </td>
                    {category.sizes.map((sizeId) => (
                      <td key={sizeId} className="py-3 text-right tabular-nums text-clay">
                        {item.prices[sizeId] == null ? '—' : formatInr(item.prices[sizeId])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  )
}

function sizeHeading(sizeId: MenuSizeId) {
  const size = sizeLabel.get(sizeId as 'small')
  return size ? `${size.label} · ${size.volumeMl} ml` : sizeId
}
