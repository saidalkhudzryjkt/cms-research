import { Link } from 'react-router-dom'
import { ExternalLink, Calendar, Tag } from 'lucide-react'
import type { PortfolioItem } from '@/types'
import { formatRelative } from '@/lib/utils'

interface PortfolioCardProps {
  item: PortfolioItem
}

export function PortfolioCard({ item }: PortfolioCardProps) {
  return (
    <div className="panel p-4 hover:border-terminal-green/50 transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <Link 
            to={`/portfolio/${item.slug}`}
            className="font-display text-base font-semibold text-terminal-text group-hover:text-terminal-green transition-colors"
          >
            {item.title}
          </Link>
          <p className="font-mono text-xs text-terminal-dim mt-1">
            {item.type} • {item.year}
          </p>
        </div>
        {item.featured && (
          <span className="px-2 py-1 bg-terminal-amber/10 border border-terminal-amber/30 rounded-sm font-mono text-xs text-terminal-amber">
            Featured
          </span>
        )}
      </div>

      <p className="text-terminal-dim text-sm mb-3 line-clamp-2">
        {item.description}
      </p>

      {/* Tags */}
      {item.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {item.tags.slice(0, 3).map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-2 py-1 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-dim"
            >
              <Tag size={8} />
              {tag}
            </span>
          ))}
          {item.tags.length > 3 && (
            <span className="px-2 py-1 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-dim">
              +{item.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Links */}
      {item.links.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {item.links.slice(0, 2).map((link, index) => (
            <a
              key={index}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-1 bg-terminal-surface border border-terminal-border rounded-sm font-mono text-xs text-terminal-dim hover:text-terminal-green hover:border-terminal-green transition-colors"
            >
              <ExternalLink size={8} />
              {link.label}
            </a>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-terminal-border">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-terminal-green rounded-sm flex items-center justify-center">
            <span className="text-white font-mono text-xs">
              {item.author.username.charAt(0).toUpperCase()}
            </span>
          </div>
          <span className="font-mono text-xs text-terminal-dim">
            {item.author.username}
          </span>
        </div>
        <div className="flex items-center gap-1 text-terminal-dim">
          <Calendar size={10} />
          <span className="font-mono text-xs">
            {formatRelative(item.createdAt)}
          </span>
        </div>
      </div>
    </div>
  )
}
