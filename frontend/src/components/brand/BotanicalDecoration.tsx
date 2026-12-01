import { cn } from '@/lib/utils.ts'

export type BotanicalVariant = 'branch' | 'floral' | 'beans' | 'divider' | 'storefront' | 'barista' | 'machine' | 'seating' | 'empty'

export function BotanicalDecoration({
  variant = 'branch',
  className,
  hideOnMobile = false,
}: {
  variant?: BotanicalVariant
  className?: string
  hideOnMobile?: boolean
}) {
  return (
    <div className={cn('pointer-events-none select-none text-[#7C3224]', hideOnMobile && 'hidden md:block', className)} aria-hidden>
      {variant === 'branch' ? <Branch /> : null}
      {variant === 'floral' ? <Floral /> : null}
      {variant === 'beans' ? <Beans /> : null}
      {variant === 'divider' ? <Divider /> : null}
      {variant === 'storefront' ? <Storefront /> : null}
      {variant === 'barista' ? <Barista /> : null}
      {variant === 'machine' ? <Machine /> : null}
      {variant === 'seating' ? <Seating /> : null}
      {variant === 'empty' ? <EmptyCup /> : null}
    </div>
  )
}

function Branch() {
  return (
    <svg viewBox="0 0 180 90" className="botanical-float h-16 w-32">
      <path d="M10 70c30-8 48-28 70-32 22 6 40 20 70 18" fill="none" stroke="#9E472A" strokeWidth="1.4" />
      <path d="M48 52c-8-14-4-24 6-30 8 10 6 20-2 28" fill="#B6563B" opacity="0.85" />
      <path d="M78 42c10-12 22-12 28-2-10 6-18 6-26 4" fill="#7C3224" />
      <path d="M112 48c8-16 20-14 24-2-12 4-18 8-22 12" fill="#C57457" />
      <circle cx="96" cy="28" r="3" fill="#D78567" />
    </svg>
  )
}

function Floral() {
  return (
    <svg viewBox="0 0 120 70" className="botanical-float h-12 w-24">
      <path d="M8 50c24-6 36-20 52-22" fill="none" stroke="#9E472A" strokeWidth="1.3" />
      <path d="M40 38c-6-10 0-16 8-16 2 8 0 14-6 16" fill="#B6563B" />
      <path d="M62 30c8-8 16-4 14 4-8 0-12 0-14-2" fill="#7C3224" />
      <circle cx="78" cy="22" r="2.5" fill="#D78567" />
      <circle cx="88" cy="30" r="2" fill="#C57457" />
    </svg>
  )
}

function Beans() {
  return (
    <svg viewBox="0 0 90 50" className="h-10 w-20">
      <ellipse cx="28" cy="26" rx="12" ry="16" fill="#7C3224" transform="rotate(-20 28 26)" />
      <path d="M24 16c4 8 4 16 0 22" stroke="#D78567" strokeWidth="1" fill="none" />
      <ellipse cx="58" cy="28" rx="11" ry="14" fill="#9E472A" transform="rotate(18 58 28)" />
    </svg>
  )
}

function Divider() {
  return (
    <svg viewBox="0 0 220 16" className="h-3 w-40">
      <path d="M4 8h70" stroke="#C57457" strokeWidth="1" />
      <path d="M90 8c6-6 10-6 14 0 4 6 8 6 14 0" fill="none" stroke="#7C3224" strokeWidth="1.2" />
      <path d="M132 8h70" stroke="#C57457" strokeWidth="1" />
    </svg>
  )
}

function Storefront() {
  return (
    <svg viewBox="0 0 220 120" className="h-28 w-52">
      <path d="M20 50h180v58H20V50Z" fill="#FFFDFC" stroke="#7C3224" strokeWidth="1.4" />
      <path d="M16 50h188L180 28H40L16 50Z" fill="#B6563B" />
      <path d="M70 70h30v38H70V70Z" fill="#FAF5F0" stroke="#7C3224" />
      <path d="M120 72h50v20h-50V72Z" fill="#F6E4DA" stroke="#9E472A" />
      <text x="78" y="44" fill="#FFFDFC" fontSize="12" fontFamily="Georgia, serif">CaféIQ</text>
    </svg>
  )
}

function Barista() {
  return (
    <svg viewBox="0 0 140 120" className="h-28 w-32">
      <circle cx="70" cy="36" r="14" fill="#D78567" />
      <path d="M48 100c4-24 14-32 22-32s18 8 22 32" fill="#7C3224" />
      <path d="M86 78h22v16H92" fill="none" stroke="#9E472A" strokeWidth="1.4" />
      <path d="M40 70c16-8 20 6 8 12" fill="#B6563B" />
    </svg>
  )
}

function Machine() {
  return (
    <svg viewBox="0 0 140 110" className="h-24 w-32">
      <rect x="28" y="22" width="84" height="62" rx="6" fill="#7C3224" />
      <rect x="40" y="32" width="28" height="18" rx="2" fill="#D78567" />
      <path d="M78 70h16v16H74" fill="none" stroke="#C57457" strokeWidth="2" />
      <path d="M48 84h20v8H48z" fill="#35241E" />
    </svg>
  )
}

function Seating() {
  return (
    <svg viewBox="0 0 140 90" className="h-20 w-32">
      <rect x="40" y="40" width="60" height="8" rx="2" fill="#B6563B" />
      <path d="M28 36h16v28H28z" fill="#7C3224" />
      <path d="M96 36h16v28H96z" fill="#7C3224" />
      <path d="M108 18c10 8 8 20-2 24" fill="#9E472A" />
    </svg>
  )
}

function EmptyCup() {
  return (
    <svg viewBox="0 0 80 70" className="h-16 w-16">
      <path d="M18 24h32v18a12 12 0 0 1-12 12h-8a12 12 0 0 1-12-12V24Z" fill="none" stroke="#7C3224" strokeWidth="1.6" />
      <path d="M50 30h8a6 6 0 0 1 0 12h-8" fill="none" stroke="#9E472A" strokeWidth="1.6" />
      <path d="M30 12c2 4 1 6-1 8" fill="none" stroke="#C57457" strokeWidth="1.4" />
    </svg>
  )
}
