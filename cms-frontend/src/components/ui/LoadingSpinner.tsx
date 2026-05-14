import { Loader2 } from 'lucide-react'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Loader2 
        size={size === 'sm' ? 16 : size === 'md' ? 24 : 32}
        className={`animate-spin text-terminal-green ${sizeClasses[size]}`}
      />
    </div>
  )
}

interface LoadingPageProps {
  message?: string
}

export function LoadingPage({ message = 'Loading...' }: LoadingPageProps) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 animate-fade-in">
      <div className="w-full max-w-sm">
        <div className="panel">
          <div className="panel-header">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-terminal-red/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-terminal-amber/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-terminal-green/70" />
            </div>
            <span className="font-mono text-xs text-terminal-dim ml-2">loading</span>
          </div>

          <div className="p-6">
            <div className="flex flex-col items-center justify-center space-y-4">
              <LoadingSpinner size="lg" />
              <p className="font-mono text-xs text-terminal-dim animate-pulse">
                {message}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface LoadingCardProps {
  message?: string
  className?: string
}

export function LoadingCard({ message = 'Loading...', className = '' }: LoadingCardProps) {
  return (
    <div className={`panel ${className}`}>
      <div className="p-6">
        <div className="flex flex-col items-center justify-center space-y-4">
          <LoadingSpinner size="md" />
          <p className="font-mono text-xs text-terminal-dim animate-pulse">
            {message}
          </p>
        </div>
      </div>
    </div>
  )
}
