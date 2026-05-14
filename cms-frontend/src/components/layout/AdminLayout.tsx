import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, FileText, Briefcase,
  Image, Settings, LogOut, Plus, Eye, BookOpen,
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

const navItems = [
  { label: 'Dashboard',  path: '/admin',            icon: LayoutDashboard, exact: true },
  { label: 'Articles',   path: '/admin/articles',   icon: FileText },
  { label: 'Portfolio',  path: '/admin/portfolio',  icon: Briefcase },
  { label: 'Media',      path: '/admin/media',      icon: Image },
  { label: 'Settings',   path: '/admin/settings',   icon: Settings },
]

export function AdminLayout() {
  const { user, logout } = useAuthStore()

  return (
    <div className="flex h-screen overflow-hidden bg-terminal-bg">

      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-white border-r border-terminal-border flex flex-col">

        {/* Logo */}
        <div className="px-5 py-4 border-b border-terminal-border">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-terminal-green rounded-sm flex items-center justify-center">
              <BookOpen size={13} className="text-white" />
            </div>
            <div>
              <div className="font-display text-sm font-semibold text-terminal-text leading-none">
                Research CMS
              </div>
              <div className="font-mono text-xs text-terminal-dim mt-0.5">Admin Panel</div>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-terminal-border">
            <span className="dot-online" />
            <span className="font-sans text-xs text-terminal-dim">{user?.username}</span>
            <span className="tag-green ml-auto">{user?.role}</span>
          </div>
        </div>

        {/* Quick action */}
        <div className="px-3 py-3 border-b border-terminal-border">
          <NavLink
            to="/admin/editor/new"
            className="flex items-center gap-2 w-full btn-primary text-xs px-3 py-2 justify-center"
          >
            <Plus size={12} />
            New Article
          </NavLink>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-2 overflow-y-auto px-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 px-3 py-2 rounded-sm font-sans text-sm transition-colors duration-100 mb-0.5',
                  isActive
                    ? 'text-terminal-green bg-terminal-green/10 font-medium'
                    : 'text-terminal-dim hover:text-terminal-text hover:bg-terminal-muted'
                )
              }
            >
              <item.icon size={14} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="border-t border-terminal-border p-3 space-y-0.5">
          <NavLink
            to="/"
            className="flex items-center gap-2 px-3 py-2 rounded-sm font-sans text-sm text-terminal-dim hover:text-terminal-text hover:bg-terminal-muted transition-colors"
          >
            <Eye size={13} />
            View Site
          </NavLink>
          <button
            onClick={logout}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-sm font-sans text-sm text-terminal-red/70 hover:text-terminal-red hover:bg-red-50 transition-colors"
          >
            <LogOut size={13} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto bg-terminal-bg">
        <Outlet />
      </main>
    </div>
  )
}
