import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './lib/AuthContext.ts'
import Layout from './components/Layout.tsx'
import Login from './pages/Login.tsx'
import Home from './pages/Home.tsx'
import Projects from './pages/Projects.tsx'
import Suppliers from './pages/Suppliers.tsx'
import Jobs from './pages/Jobs.tsx'
import JobDetail from './pages/JobDetail.tsx'

export default function App() {
  const { session, loading } = useAuth()

  if (loading) return <p className="p-6 text-slate-500">Loading…</p>
  if (!session) return <Login />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="projects" element={<Projects />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobDetail />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
