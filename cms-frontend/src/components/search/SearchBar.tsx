import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'

interface SearchBarProps {
  placeholder?: string
  className?: string
}

export function SearchBar({ placeholder = "Search articles, portfolio...", className = "" }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()
  const debouncedQuery = useDebounce(query, 300)

  useEffect(() => {
    if (debouncedQuery.length > 2) {
      setIsOpen(true)
    } else {
      setIsOpen(false)
    }
  }, [debouncedQuery])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`)
      setIsOpen(false)
    }
  }

  const handleClear = () => {
    setQuery('')
    setIsOpen(false)
  }

  return (
    <div className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-dim" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.length > 2 && setIsOpen(true)}
            placeholder={placeholder}
            className="w-full pl-9 pr-8 py-1.5 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-text placeholder-terminal-dim focus:outline-none focus:border-terminal-green focus:bg-terminal-surface transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-terminal-dim hover:text-terminal-text transition-colors"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </form>

      {/* Quick suggestions dropdown */}
      {isOpen && (
        <div className="absolute top-full mt-1 w-full bg-terminal-surface border border-terminal-border rounded-sm shadow-lg z-50">
          <div className="p-2">
            <p className="font-mono text-xs text-terminal-dim mb-2">
              Press Enter to search for "{debouncedQuery}"
            </p>
            <div className="space-y-1">
              <button
                onClick={() => {
                  navigate(`/search?q=${encodeURIComponent(debouncedQuery)}&type=articles`)
                  setIsOpen(false)
                }}
                className="w-full text-left px-2 py-1 font-mono text-xs text-terminal-dim hover:text-terminal-green hover:bg-terminal-muted rounded-sm transition-colors"
              >
                Search in Articles →
              </button>
              <button
                onClick={() => {
                  navigate(`/search?q=${encodeURIComponent(debouncedQuery)}&type=portfolio`)
                  setIsOpen(false)
                }}
                className="w-full text-left px-2 py-1 font-mono text-xs text-terminal-dim hover:text-terminal-green hover:bg-terminal-muted rounded-sm transition-colors"
              >
                Search in Portfolio →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
