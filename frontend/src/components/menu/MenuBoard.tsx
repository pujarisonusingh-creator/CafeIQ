import { cafe } from '@/data/cafeDataset.ts'
import { formatInr } from '@/lib/format.ts'

export function MenuBoard({ category }: { category: string }) {
  const names = [...new Set(cafe.menu.map((item) => item.category))]
  const categories = names
    .filter((name) => category === 'all' || name === category)
    .map((name) => ({ name, items: cafe.menu.filter((item) => item.category === name) }))

  return (
    <div className="space-y-8">
      {categories.map((group) => (
        <section key={group.name}>
          <div className="border-b border-ink/15 pb-2">
            <h2 className="font-serif text-xl tracking-tight text-ink">{group.name}</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase tracking-[0.14em] text-muted">
              <tr>
                <th className="py-2 font-medium">Item</th>
                <th className="py-2 text-right font-medium">Price</th>
                <th className="py-2 text-right font-medium">Est. cost</th>
              </tr>
            </thead>
            <tbody>
              {group.items.map((item) => (
                <tr key={item.id} className="border-t border-line">
                  <td className="py-3 pr-4">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-muted">{item.id}</p>
                  </td>
                  <td className="py-3 text-right tabular-nums text-clay">{formatInr(item.price)}</td>
                  <td className="py-3 text-right tabular-nums text-muted">{formatInr(item.estimatedCost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  )
}
