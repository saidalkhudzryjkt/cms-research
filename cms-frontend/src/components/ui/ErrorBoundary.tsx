import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="min-h-screen flex items-center justify-center px-4 animate-fade-in">
          <div className="w-full max-w-md">
            <div className="panel">
              <div className="panel-header">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-terminal-red/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-terminal-amber/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-terminal-green/70" />
                </div>
                <span className="font-mono text-xs text-terminal-dim ml-2">error.500</span>
              </div>

              <div className="p-6">
                {/* Error Icon */}
                <div className="flex items-center justify-center mb-6">
                  <div className="w-12 h-12 bg-terminal-red rounded-full flex items-center justify-center">
                    <AlertTriangle size={24} className="text-white" />
                  </div>
                </div>

                {/* Header */}
                <div className="text-center mb-6">
                  <h1 className="font-display text-lg font-semibold text-terminal-text mb-2">
                    Something went wrong
                  </h1>
                  <p className="font-mono text-xs text-terminal-dim">
                    We encountered an unexpected error. Please try again.
                  </p>
                </div>

                
                {/* Actions */}
                <div className="space-y-3">
                  <button
                    onClick={() => window.location.reload()}
                    className="w-full btn-primary text-xs py-2 flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={12} />
                    Reload Page
                  </button>
                  
                  <button
                    onClick={() => this.setState({ hasError: false, error: undefined })}
                    className="w-full btn-secondary text-xs py-2"
                  >
                    Try Again
                  </button>
                </div>

                {/* Support Info */}
                <div className="mt-6 text-center">
                  <p className="font-mono text-xs text-terminal-dim">
                    If the problem persists, contact support
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
