import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell.tsx'
import { OverviewPage } from '@/pages/OverviewPage.tsx'
import { SampleRoute } from '@/pages/SampleRoute.tsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<OverviewPage />} />
          <Route path=":moduleId" element={<SampleRoute />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
