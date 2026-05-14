import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center animate-fade-in">
      <div className="text-center">
        <div className="font-mono text-6xl font-bold text-terminal-green mb-4">404</div>
        <p className="font-mono text-sm text-terminal-dim mb-2">
          <span className="text-terminal-red">Error:</span> path not found
        </p>
        <p className="font-mono text-xs text-terminal-dim/50 mb-6">
          The requested route does not exist in the filesystem.
        </p>
        <Link to="/" className="btn-primary text-xs px-4 py-2">
          cd ~/ →
        </Link>
      </div>
    </div>
  )
}
