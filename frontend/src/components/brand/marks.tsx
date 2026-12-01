import type { ReactElement, SVGProps } from 'react'
import { cn } from '@/lib/utils.ts'

type IconProps = SVGProps<SVGSVGElement> & { className?: string }

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function BrandIcon({ name, className }: { name: string; className?: string }) {
  const Comp = icons[name] ?? AnalyticsIcon
  return <Comp className={cn('size-6 shrink-0', className)} aria-hidden />
}

const icons: Record<string, (props: IconProps) => ReactElement> = {
  analytics: AnalyticsIcon,
  floor: FloorIcon,
  kitchen: KitchenIcon,
  orders: OrdersIcon,
  menu: MenuIcon,
  inventory: InventoryIcon,
  staff: StaffIcon,
  settings: SettingsIcon,
  coffee: CoffeeIcon,
  croissant: CroissantIcon,
  cake: CakeIcon,
  beans: BeansIcon,
  milk: MilkIcon,
  dine: FloorIcon,
  takeaway: CupIcon,
  counter: OrdersIcon,
}

function AnalyticsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M4 19h16" />
      <path d="M7 16v-4" />
      <path d="M12 16V8" />
      <path d="M17 16v-6" />
    </svg>
  )
}
function FloorIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M4 10h16" />
      <path d="M6 10v7" />
      <path d="M18 10v7" />
      <path d="M8 7h8" />
      <path d="M9 7c0-1.2 1.2-2 3-2s3 .8 3 2" />
    </svg>
  )
}
function KitchenIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M8 11a4 4 0 0 1 8 0" />
      <path d="M6 14h12v2a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5v-2Z" />
      <path d="M12 4v2" />
    </svg>
  )
}
function OrdersIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M7 3h8l4 4v14H7V3Z" />
      <path d="M15 3v4h4" />
      <path d="M9 12h6" />
      <path d="M9 16h4" />
    </svg>
  )
}
function MenuIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M8 8h8" />
      <path d="M9 12h6" />
      <path d="M5 6c0 6 2 12 7 14 5-2 7-8 7-14-4 1-10 1-14 0Z" />
    </svg>
  )
}
function InventoryIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M4 8h16v11H4V8Z" />
      <path d="M8 8V6h8v2" />
      <path d="M4 12h16" />
    </svg>
  )
}
function StaffIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <circle cx="12" cy="8" r="3" />
      <path d="M6 19c1.2-3 3.2-4.5 6-4.5S16.8 16 18 19" />
    </svg>
  )
}
function SettingsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.5M12 18.5V21M4.9 6.5l1.8 1.8M17.3 15.7l1.8 1.8M3 12h2.5M18.5 12H21M4.9 17.5l1.8-1.8M17.3 8.3l1.8-1.8" />
    </svg>
  )
}
function CoffeeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M6 9h9v5a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V9Z" />
      <path d="M15 11h2a2 2 0 0 1 0 4h-2" />
      <path d="M9 5c.4 1 .2 1.6-.2 2.4" />
    </svg>
  )
}
function CupIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M8 7h8l-1 11H9L8 7Z" />
      <path d="M8 10h8" />
    </svg>
  )
}
function CroissantIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M4 14c2-6 14-6 16 0" />
      <path d="M7 13c1 2 3 3 5 3s4-1 5-3" />
    </svg>
  )
}
function CakeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M5 14h14v5H5v-5Z" />
      <path d="M7 14c1-2 2-2 3 0s2 2 3 0 2-2 3 0 2 2 3 0" />
      <path d="M12 8v3" />
    </svg>
  )
}
function BeansIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M9 6c3 0 4 3 4 6s-1 6-4 6-4-3-4-6 1-6 4-6Z" />
      <path d="M15 8c2 1 3 3 3 5s-1 4-3 5" />
    </svg>
  )
}
function MilkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...stroke} {...props}>
      <path d="M9 4h6l1 4v12H8V8l1-4Z" />
      <path d="M8 10h8" />
    </svg>
  )
}

export function categoryIcon(category: string) {
  if (category === 'Bakery') return 'croissant'
  if (category === 'Desserts') return 'cake'
  if (category === 'Tea') return 'beans'
  if (category === 'Snacks') return 'inventory'
  return 'coffee'
}
