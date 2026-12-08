import { NavLink, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import { APP_VERSION } from '../lib/version.ts'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/projects', label: 'Projects', end: false },
  { to: '/jobs', label: 'Jobs', end: false },
  { to: '/policies', label: 'Policies', end: false },
  { to: '/bills', label: 'Bills', end: false },
  { to: '/documents', label: 'Docs', end: false },
  { to: '/assets', label: 'Assets', end: false },
  { to: '/suppliers', label: 'Suppliers', end: false },
]

export default function Layout() {
  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col">
      <header className="flex items-center justify-between px-4 py-3">
        <h1 className="text-lg font-semibold">
          Household <span className="text-xs font-normal text-slate-400">v{APP_VERSION}</span>
        </h1>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="text-sm text-slate-500 hover:text-slate-800"
        >
          Sign out
        </button>
      </header>
      <main className="flex-1 px-4 pb-24">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto grid max-w-3xl grid-cols-4 sm:grid-cols-8">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `block py-2 text-center text-xs sm:text-sm ${isActive ? 'font-semibold text-blue-700' : 'text-slate-600'}`
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
