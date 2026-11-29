/** Default profile. A café replaces these values; nothing here is read from sales_data.csv. */
export const cafeProfile = {
  name: 'Atelier Coffee',
  city: 'Sample city',
  currency: 'INR',
  taxLabel: 'Tax',
  taxRate: 0.05,
  note: 'Stored in cafeProfile.ts so each café can change the name, tax, and menu without rewriting the screens.',
}

export const menuSizes = [
  { id: 'small', label: 'Small', volumeMl: 237 },
  { id: 'regular', label: 'Regular', volumeMl: 354 },
  { id: 'large', label: 'Large', volumeMl: 473 },
] as const

export type MenuSizeId = (typeof menuSizes)[number]['id'] | 'each'
