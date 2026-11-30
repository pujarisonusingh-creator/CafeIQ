import type { MenuSizeId } from '@/data/cafeProfile.ts'

export type Addon = { id: string; name: string; price: number }

export type CatalogItem = {
  id: string
  name: string
  category: string
  detail: string
  prices: Partial<Record<MenuSizeId, number>>
  addons?: Addon[]
}

export type CatalogCategory = {
  id: string
  name: string
  sizes: MenuSizeId[]
}

/** Sample board. Names and prices are original defaults, not a chain menu. */
export const catalogCategories: CatalogCategory[] = [
  { id: 'espresso', name: 'Espresso', sizes: ['small', 'regular', 'large'] },
  { id: 'cold-brew', name: 'Cold brew', sizes: ['small', 'regular', 'large'] },
  { id: 'tea', name: 'Tea', sizes: ['regular', 'large'] },
  { id: 'blended', name: 'Blended', sizes: ['regular', 'large'] },
  { id: 'brew-bar', name: 'Brew bar', sizes: ['each'] },
  { id: 'food', name: 'Food', sizes: ['each'] },
]

export const catalog: CatalogItem[] = [
  { id: 'shaken-house', name: 'House shaken espresso', category: 'Espresso', detail: 'Double shot, shaken over ice', prices: { small: 265, regular: 315, large: 365 }, addons: [{ id: 'shot', name: 'Extra shot', price: 40 }] },
  { id: 'shaken-oat', name: 'Oat shaken espresso', category: 'Espresso', detail: 'Oat milk, brown sugar', prices: { small: 295, regular: 345, large: 395 }, addons: [{ id: 'shot', name: 'Extra shot', price: 40 }] },
  { id: 'shaken-cocoa', name: 'Cocoa shaken espresso', category: 'Espresso', detail: 'Cocoa and a short pull', prices: { small: 285, regular: 335, large: 385 } },
  { id: 'cold-house', name: 'House cold brew', category: 'Cold brew', detail: 'Steeped overnight', prices: { small: 275, regular: 325, large: 375 } },
  { id: 'cold-vanilla', name: 'Vanilla cold brew', category: 'Cold brew', detail: 'Cold brew and vanilla', prices: { small: 305, regular: 355, large: 405 } },
  { id: 'cold-citrus', name: 'Citrus cold brew', category: 'Cold brew', detail: 'Orange peel, no dairy', prices: { small: 315, regular: 365, large: 415 } },
  { id: 'cold-ginger', name: 'Ginger cold brew', category: 'Cold brew', detail: 'Ginger infusion', prices: { small: 315, regular: 365, large: 415 } },
  { id: 'chai', name: 'Masala chai', category: 'Tea', detail: 'Milk, spice, black tea', prices: { regular: 185, large: 215 }, addons: [{ id: 'jaggery', name: 'Jaggery', price: 15 }] },
  { id: 'green', name: 'Green tea', category: 'Tea', detail: 'Steeped to order', prices: { regular: 165, large: 195 } },
  { id: 'black', name: 'Black tea', category: 'Tea', detail: 'Assam leaf', prices: { regular: 155, large: 185 } },
  { id: 'blend-caramel', name: 'Caramel cream blend', category: 'Blended', detail: 'Blended milk and caramel', prices: { regular: 345, large: 395 } },
  { id: 'blend-mocha', name: 'Mocha chip blend', category: 'Blended', detail: 'Cocoa and chocolate chips', prices: { regular: 365, large: 415 } },
  { id: 'blend-cocoa', name: 'Double cocoa blend', category: 'Blended', detail: 'No coffee', prices: { regular: 335, large: 385 } },
  { id: 'iced-coffee', name: 'Iced coffee', category: 'Blended', detail: 'Brewed coffee over ice', prices: { regular: 245, large: 285 } },
  { id: 'press', name: 'French press', category: 'Brew bar', detail: '473 ml, one press', prices: { each: 220 } },
  { id: 'pour', name: 'Pour over', category: 'Brew bar', detail: 'Single cup', prices: { each: 240 } },
  { id: 'toast', name: 'Avocado toast', category: 'Food', detail: 'Sourdough, chilli, lime', prices: { each: 340 }, addons: [{ id: 'oil', name: 'Chilli oil', price: 20 }] },
  { id: 'wrap', name: 'Roasted vegetable wrap', category: 'Food', detail: 'Greens and hummus', prices: { each: 320 } },
  { id: 'tiramisu', name: 'Tiramisu cup', category: 'Food', detail: 'Mascarpone, cocoa', prices: { each: 295 } },
  { id: 'cake', name: 'Baked cheesecake', category: 'Food', detail: 'Slice', prices: { each: 310 } },
]

export type RecipePart = { name: string; qty: number; unit: string }

/** Sample recipes the café can edit. Quantities are defaults, not taken from the CSV. */
export const sampleRecipes: { itemId: string; parts: RecipePart[] }[] = [
  { itemId: 'shaken-house', parts: [{ name: 'Espresso', qty: 36, unit: 'ml' }, { name: 'Ice', qty: 120, unit: 'g' }] },
  { itemId: 'shaken-oat', parts: [{ name: 'Espresso', qty: 36, unit: 'ml' }, { name: 'Oat milk', qty: 160, unit: 'ml' }, { name: 'Brown sugar', qty: 12, unit: 'g' }] },
  { itemId: 'shaken-cocoa', parts: [{ name: 'Espresso', qty: 36, unit: 'ml' }, { name: 'Cocoa', qty: 8, unit: 'g' }, { name: 'Milk', qty: 140, unit: 'ml' }] },
  { itemId: 'cold-house', parts: [{ name: 'Cold brew concentrate', qty: 90, unit: 'ml' }, { name: 'Water', qty: 90, unit: 'ml' }] },
  { itemId: 'cold-vanilla', parts: [{ name: 'Cold brew concentrate', qty: 90, unit: 'ml' }, { name: 'Vanilla syrup', qty: 15, unit: 'ml' }, { name: 'Milk', qty: 40, unit: 'ml' }] },
  { itemId: 'cold-citrus', parts: [{ name: 'Cold brew concentrate', qty: 80, unit: 'ml' }, { name: 'Orange peel syrup', qty: 20, unit: 'ml' }] },
  { itemId: 'cold-ginger', parts: [{ name: 'Cold brew concentrate', qty: 80, unit: 'ml' }, { name: 'Ginger syrup', qty: 15, unit: 'ml' }] },
  { itemId: 'chai', parts: [{ name: 'Black tea', qty: 4, unit: 'g' }, { name: 'Milk', qty: 160, unit: 'ml' }, { name: 'Chai spice', qty: 3, unit: 'g' }] },
  { itemId: 'green', parts: [{ name: 'Green tea', qty: 3, unit: 'g' }] },
  { itemId: 'black', parts: [{ name: 'Black tea', qty: 3, unit: 'g' }] },
  { itemId: 'blend-caramel', parts: [{ name: 'Milk', qty: 180, unit: 'ml' }, { name: 'Caramel sauce', qty: 25, unit: 'g' }, { name: 'Ice', qty: 100, unit: 'g' }] },
  { itemId: 'blend-mocha', parts: [{ name: 'Milk', qty: 160, unit: 'ml' }, { name: 'Cocoa', qty: 12, unit: 'g' }, { name: 'Chocolate chips', qty: 15, unit: 'g' }] },
  { itemId: 'blend-cocoa', parts: [{ name: 'Milk', qty: 180, unit: 'ml' }, { name: 'Cocoa', qty: 16, unit: 'g' }] },
  { itemId: 'iced-coffee', parts: [{ name: 'Brewed coffee', qty: 180, unit: 'ml' }, { name: 'Ice', qty: 100, unit: 'g' }] },
  { itemId: 'press', parts: [{ name: 'Coffee beans', qty: 30, unit: 'g' }, { name: 'Water', qty: 450, unit: 'ml' }] },
  { itemId: 'pour', parts: [{ name: 'Coffee beans', qty: 18, unit: 'g' }, { name: 'Water', qty: 250, unit: 'ml' }] },
  { itemId: 'toast', parts: [{ name: 'Sourdough', qty: 2, unit: 'slices' }, { name: 'Avocado', qty: 1, unit: 'piece' }] },
  { itemId: 'wrap', parts: [{ name: 'Tortilla', qty: 1, unit: 'piece' }, { name: 'Hummus', qty: 40, unit: 'g' }, { name: 'Roasted vegetables', qty: 80, unit: 'g' }] },
  { itemId: 'tiramisu', parts: [{ name: 'Mascarpone', qty: 60, unit: 'g' }, { name: 'Espresso', qty: 20, unit: 'ml' }, { name: 'Cocoa', qty: 3, unit: 'g' }] },
  { itemId: 'cake', parts: [{ name: 'Cheesecake slice', qty: 1, unit: 'piece' }] },
]

export function itemsIn(category: string) {
  return catalog.filter((item) => item.category === category)
}

export function findItem(id: string) {
  return catalog.find((item) => item.id === id)
}
