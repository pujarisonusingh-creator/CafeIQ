import type { ComponentType } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { AnalyticsPage, ForecastingPage, InventoryPage, PurchasesPage, RecipesPage, ReportsPage, SettingsPage, SuppliersPage } from '@/pages/SamplePages.tsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { CalendarPage } from '@/pages/CalendarPage.tsx'
import { FloorPage } from '@/pages/FloorPage.tsx'
import { KitchenPage } from '@/pages/KitchenPage.tsx'
import { LoginPage } from '@/pages/LoginPage.tsx'
import { MenuPage } from '@/pages/MenuPage.tsx'
import { OnboardPage } from '@/pages/OnboardPage.tsx'
import { OrdersPage } from '@/pages/OrdersPage.tsx'
import { PosPage } from '@/pages/PosPage.tsx'
import { StaffPage } from '@/pages/StaffPage.tsx'

const pages: Record<string, ComponentType> = {
  pos: PosPage,
  floor: FloorPage,
  kitchen: KitchenPage,
  orders: OrdersPage,
  menu: MenuPage,
  calendar: CalendarPage,
  staff: StaffPage,
  onboard: OnboardPage,
  login: LoginPage,
  inventory: InventoryPage,
  recipes: RecipesPage,
  suppliers: SuppliersPage,
  purchases: PurchasesPage,
  forecasting: ForecastingPage,
  analytics: AnalyticsPage,
  reports: ReportsPage,
  settings: SettingsPage,
}

export function SampleRoute() {
  const { moduleId } = useParams()
  const Page = moduleId ? pages[moduleId] : undefined
  if (!Page) return <NotFound />
  return <Page />
}

function NotFound() {
  useDocumentTitle('Not found')
  return (
    <div className="space-y-4">
      <PageHeader title="Page not found" description="That address is not part of CaféIQ." />
      <Link to="/" className="text-sm font-medium underline decoration-line underline-offset-2">Back to overview</Link>
    </div>
  )
}
