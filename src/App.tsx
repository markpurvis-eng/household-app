import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './lib/AuthContext.ts'
import Layout from './components/Layout.tsx'
import Login from './pages/Login.tsx'
import Home from './pages/Home.tsx'
import AssetPage from './pages/AssetPage.tsx'
import AssetDetails from './pages/AssetDetails.tsx'
import Projects from './pages/Projects.tsx'
import Suppliers from './pages/Suppliers.tsx'
import Jobs from './pages/Jobs.tsx'
import JobDetail from './pages/JobDetail.tsx'
import Policies from './pages/Policies.tsx'
import Bills from './pages/Bills.tsx'
import Documents from './pages/Documents.tsx'
import Assets from './pages/Assets.tsx'
import Reminders from './pages/Reminders.tsx'
import Search from './pages/Search.tsx'
import Servicing from './pages/Servicing.tsx'

export default function App() {
  const { session, loading } = useAuth()

  if (loading) return <p className="p-6 text-slate-500">Loading…</p>
  if (!session) return <Login />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="asset/:id" element={<AssetPage />} />
        <Route path="asset/:id/details" element={<AssetDetails />} />
        <Route path="search" element={<Search />} />
        <Route path="projects" element={<Projects />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobDetail />} />
        <Route path="policies" element={<Policies />} />
        <Route path="bills" element={<Bills />} />
        <Route path="documents" element={<Documents />} />
        {/* Appliances, equipment and the car itself: rows of the `assets` table (not the app's top-level assets). */}
        <Route path="items" element={<Assets />} />
        <Route path="reminders" element={<Reminders />} />
        <Route path="servicing" element={<Servicing />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
