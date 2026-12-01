import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell.tsx'
import { ShiftProvider } from '@/contexts/ShiftContext.tsx'
import { StaffProvider } from '@/contexts/StaffContext.tsx'
import { StockProvider } from '@/contexts/StockContext.tsx'
import { WorkspaceProvider } from '@/contexts/WorkspaceContext.tsx'
import { OverviewPage } from '@/pages/OverviewPage.tsx'
import { SampleRoute } from '@/pages/SampleRoute.tsx'

export default function App() {
  return (
    <BrowserRouter>
      <WorkspaceProvider>
      <ShiftProvider>
        <StaffProvider>
        <StockProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<OverviewPage />} />
            <Route path=":moduleId" element={<SampleRoute />} />
          </Route>
        </Routes>
        </StockProvider>
        </StaffProvider>
      </ShiftProvider>
      </WorkspaceProvider>
    </BrowserRouter>
  )
}
