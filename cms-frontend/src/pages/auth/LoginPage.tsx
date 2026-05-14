import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { Terminal, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { authApi } from '@/lib/api'
import toast from 'react-hot-toast'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as any)?.from?.pathname ?? '/'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    try {
      const res = await authApi.login(email, password)
      const { user, token } = res.data.data
      setAuth(user, token)
      toast.success(`Welcome back, ${user.username}`)
      navigate(from, { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 animate-fade-in">
      <div className="w-full max-w-sm">
        {/* Window chrome */}
        <div className="panel">
          <div className="panel-header">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-terminal-red/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-terminal-amber/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-terminal-green/70" />
            </div>
            <span className="font-mono text-xs text-terminal-dim ml-2">auth.login</span>
          </div>

          <div className="p-6">
            {/* Logo */}
            <div className="flex items-center gap-2 mb-6">
              <Terminal size={18} className="text-terminal-green" />
              <span className="font-mono text-sm font-bold">
                cmd<span className="text-terminal-green">_</span>portal
              </span>
            </div>

            <div className="mb-5">
              <p className="font-mono text-xs text-terminal-green mb-1">$ authenticate user</p>
              <p className="font-mono text-xs text-terminal-dim">Enter credentials to access private content</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="font-mono text-xs text-terminal-dim block mb-1">
                  email<span className="text-terminal-red">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="input-cmd"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="font-mono text-xs text-terminal-dim block mb-1">
                  password<span className="text-terminal-red">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-cmd pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-terminal-dim hover:text-terminal-text"
                  >
                    {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <>
                    <span className="font-mono text-xs animate-pulse">authenticating</span>
                    <span className="animate-cursor-blink">█</span>
                  </>
                ) : (
                  <span className="font-mono text-xs">login →</span>
                )}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-terminal-border space-y-2">
              <div className="text-center">
                <Link 
                  to="/register" 
                  className="font-mono text-xs text-terminal-green hover:text-terminal-text transition-colors"
                >
                  Create new account →
                </Link>
              </div>
              <div className="text-center">
                <Link 
                  to="/forgot-password" 
                  className="font-mono text-xs text-terminal-dim hover:text-terminal-text transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="text-center">
                <Link to="/" className="font-mono text-xs text-terminal-dim hover:text-terminal-text transition-colors">
                  ← back to public portal
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Hint */}
        <p className="font-mono text-xs text-terminal-dim/50 text-center mt-3">
          Private research portal. Authorized access only.
        </p>
      </div>
    </div>
  )
}
