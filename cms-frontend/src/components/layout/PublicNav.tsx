import { Link, useLocation } from 'react-router-dom'
import { Lock, Menu, X, BookOpen, User } from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'
import { SearchBar } from '@/components/search/SearchBar'

const navLinks = [
  { label: 'Articles', path: '/articles' },
  { label: 'Portfolio', path: '/portfolio' },
  { label: 'Research', path: '/articles?category=research' },
]

export function PublicNav() {
  const [open, setOpen] = useState(false)
  const { isAuthenticated, isAdmin, logout } = useAuthStore()
  const location = useLocation()

  return (
    <nav className="border-b border-terminal-border bg-white/95 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-7 h-7 bg-terminal-green rounded-sm flex items-center justify-center">
            <BookOpen size={13} className="text-white" />
          </div>
          <span className="font-display text-base font-semibold text-terminal-text group-hover:text-terminal-green transition-colors tracking-tight">
            Research Portal
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                'font-sans text-sm px-4 py-1.5 rounded-sm transition-colors',
                location.pathname === link.path.split('?')[0]
                  ? 'text-terminal-green font-medium bg-terminal-green/10'
                  : 'text-terminal-dim hover:text-terminal-text hover:bg-terminal-muted'
              )}
            >
              {link.label}
            </Link>
          ))}

          <div className="w-px h-4 bg-terminal-border mx-2" />

          {/* Search Bar */}
          <div className="w-64">
            <SearchBar />
          </div>

          <div className="w-px h-4 bg-terminal-border mx-2" />

          {isAuthenticated ? (
            <>
              {isAdmin() && (
                <Link to="/admin" className="btn-primary text-xs px-3 py-1.5 mr-1">
                  Admin
                </Link>
              )}
              <Link
                to="/profile"
                className="flex items-center gap-1.5 font-sans text-sm text-terminal-cyan hover:text-terminal-text transition-colors mr-2"
              >
                <User size={12} />
                Profile
              </Link>
              <Link
                to="/vault"
                className="flex items-center gap-1.5 font-sans text-sm text-terminal-amber hover:text-terminal-text transition-colors mr-2"
              >
                <Lock size={12} />
                Vault
              </Link>
              <button
                onClick={logout}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 btn-secondary text-xs px-3 py-1.5"
            >
              <Lock size={11} />
              Login
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-terminal-dim hover:text-terminal-text"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-terminal-border bg-white animate-fade-in">
          {/* Mobile Search */}
          <div className="p-4 border-b border-terminal-border">
            <SearchBar placeholder="Search..." />
          </div>
          
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setOpen(false)}
              className="block px-6 py-3 font-sans text-sm text-terminal-dim hover:text-terminal-text hover:bg-terminal-muted border-b border-terminal-border"
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <>
              <Link
                to="/vault"
                onClick={() => setOpen(false)}
                className="block px-6 py-3 font-sans text-sm text-terminal-amber border-b border-terminal-border"
              >
                Vault — Private
              </Link>
              {isAdmin() && (
                <Link
                  to="/admin"
                  onClick={() => setOpen(false)}
                  className="block px-6 py-3 font-sans text-sm text-terminal-green border-b border-terminal-border"
                >
                  Admin Panel
                </Link>
              )}
              <button
                onClick={() => { logout(); setOpen(false) }}
                className="block w-full text-left px-6 py-3 font-sans text-sm text-terminal-red"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="block px-6 py-3 font-sans text-sm text-terminal-dim"
            >
              Login
            </Link>
          )}
        </div>
      )}
    </nav>
  )
}
