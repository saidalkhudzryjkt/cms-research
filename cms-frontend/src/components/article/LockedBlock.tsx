import { Lock, Unlock } from 'lucide-react'
import type { ContentBlock } from '@/types'
import { useAuthStore } from '@/stores/authStore'

interface Props {
  block: ContentBlock
  isAdmin?: boolean
}

export function LockedBlock({ block, isAdmin = false }: Props) {
  const { isAuthenticated } = useAuthStore()
  const canView = isAuthenticated || isAdmin

  if (canView) {
    // Show content with "locked" indicator for admin
    return (
      <div className="relative border border-dashed border-terminal-amber/40 bg-terminal-amber/5 p-4 mb-4">
        <div className="flex items-center gap-1.5 mb-2 font-mono text-xs text-terminal-amber">
          <Unlock size={11} />
          <span>locked block</span>
          {block.lockLabel && <span className="text-terminal-dim">— {block.lockLabel}</span>}
        </div>
        <div
          className="prose-terminal text-sm"
          dangerouslySetInnerHTML={{ __html: block.content }}
        />
      </div>
    )
  }

  // Not authenticated — show blurred preview
  return (
    <div className="locked-block mb-4">
      {/* Blurred preview */}
      <div className="locked-block-blur text-xs font-mono text-terminal-dim leading-relaxed select-none pointer-events-none">
        {block.content.replace(/<[^>]+>/g, '').slice(0, 200)}...
      </div>

      {/* Overlay */}
      <div className="locked-block-overlay">
        <Lock size={20} className="text-terminal-amber mb-2" />
        <p className="font-mono text-xs text-terminal-amber font-semibold mb-1">
          {block.lockLabel ?? 'Private Content'}
        </p>
        <p className="font-mono text-xs text-terminal-dim mb-3">
          Login required to view this section
        </p>
        <a href="/login" className="btn-amber text-xs px-3 py-1.5">
          login to unlock →
        </a>
      </div>
    </div>
  )
}
