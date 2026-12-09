import { NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import { APP_VERSION } from '../lib/version.ts'
import { inputCls } from '../lib/ui.ts'

const links = [
  { to: '/', label: 'Home' },
  { to: '/documents', label: 'Docs' },
  { to: '/suppliers', label: 'Suppliers' },
]

export default function Layout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const onSearch = pathname === '/search'
  const query = onSearch ? (params.get('q') ?? '') : ''

  // Typing anywhere jumps to the results; further typing replaces that history entry.
  function onSearchChange(value: string) {
    navigate(`/search?q=${encodeURIComponent(value)}`, { replace: onSearch })
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col">
      <header className="space-y-2 px-4 py-3">
        <div className="flex items-center justify-between">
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
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search everything…"
          aria-label="Search everything"
          className={inputCls}
        />
      </header>
      <main className="flex-1 px-4 pb-24">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto grid max-w-3xl grid-cols-3">
          {links.map((l) => {
            const active = l.to === '/' ? !['/documents', '/suppliers'].some((p) => pathname.startsWith(p)) && !onSearch : pathname.startsWith(l.to)
            return (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  className={`block py-3 text-center text-sm ${active ? 'font-semibold text-blue-700' : 'text-slate-600'}`}
                >
                  {l.label}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
