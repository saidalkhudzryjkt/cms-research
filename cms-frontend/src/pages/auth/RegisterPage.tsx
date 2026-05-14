import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Terminal, Eye, EyeOff, User, Mail, Lock } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { authApi } from '@/lib/api'
import toast from 'react-hot-toast'

export function RegisterPage() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showConfirmPass, setShowConfirmPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !email || !password || !confirmPassword) return
    
    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }

    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      toast.error('Password must contain uppercase, lowercase, and number')
      return
    }

    setLoading(true)
    try {
      const res = await authApi.register({ username, email, password })
      const { user } = res.data.data
      toast.success(`Account created! Welcome, ${user.username}`)
      navigate('/login', { state: { message: 'Registration successful! Please login.' } })
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Registration failed')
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
            <span className="font-mono text-xs text-terminal-dim ml-2">auth.register</span>
          </div>

          <div className="p-6">
            {/* Logo */}
            <div className="flex items-center justify-center mb-6">
              <div className="w-8 h-8 bg-terminal-green rounded-sm flex items-center justify-center">
                <Terminal size={14} className="text-white" />
              </div>
            </div>

            {/* Header */}
            <div className="text-center mb-6">
              <h1 className="font-display text-lg font-semibold text-terminal-text mb-1">
                Create Account
              </h1>
              <p className="font-mono text-xs text-terminal-dim">
                Join the research portal
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username */}
              <div>
                <label className="block font-mono text-xs text-terminal-dim mb-1.5">
                  username
                </label>
                <div className="relative">
                  <User size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-dim" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-text placeholder-terminal-dim focus:outline-none focus:border-terminal-green focus:bg-terminal-surface"
                    placeholder="Enter username"
                    required
                    minLength={3}
                    maxLength={20}
                    pattern="[a-zA-Z0-9_]+"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block font-mono text-xs text-terminal-dim mb-1.5">
                  email
                </label>
                <div className="relative">
                  <Mail size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-dim" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-text placeholder-terminal-dim focus:outline-none focus:border-terminal-green focus:bg-terminal-surface"
                    placeholder="Enter email"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block font-mono text-xs text-terminal-dim mb-1.5">
                  password
                </label>
                <div className="relative">
                  <Lock size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-dim" />
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-8 pr-8 py-2 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-text placeholder-terminal-dim focus:outline-none focus:border-terminal-green focus:bg-terminal-surface"
                    placeholder="Enter password"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-terminal-dim hover:text-terminal-text"
                  >
                    {showPass ? <EyeOff size={12} /> : <Eye size={12} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block font-mono text-xs text-terminal-dim mb-1.5">
                  confirm password
                </label>
                <div className="relative">
                  <Lock size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-dim" />
                  <input
                    type={showConfirmPass ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-8 pr-8 py-2 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-text placeholder-terminal-dim focus:outline-none focus:border-terminal-green focus:bg-terminal-surface"
                    placeholder="Confirm password"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-terminal-dim hover:text-terminal-text"
                  >
                    {showConfirmPass ? <EyeOff size={12} /> : <Eye size={12} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary text-xs py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            {/* Login link */}
            <div className="mt-6 text-center">
              <p className="font-mono text-xs text-terminal-dim">
                Already have an account?{' '}
                <Link 
                  to="/login" 
                  className="text-terminal-green hover:text-terminal-text transition-colors"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
