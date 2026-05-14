import { useState, useEffect } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react'
import { passwordResetApi } from '@/lib/api'
import toast from 'react-hot-toast'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token')

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [tokenValid, setTokenValid] = useState<boolean | null>(null)
  const [email, setEmail] = useState('')

  useEffect(() => {
    if (!token) {
      setTokenValid(false)
      return
    }

    const verifyToken = async () => {
      try {
        const response = await passwordResetApi.verifyToken(token)
        const data = (response as any).data?.data || (response as any).data
        setTokenValid(data.valid)
        setEmail(data.email || '')
      } catch (error) {
        setTokenValid(false)
      }
    }

    verifyToken()
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newPassword || !confirmPassword) {
      toast.error('Please fill in all fields')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }

    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
      toast.error('Password must contain uppercase, lowercase, and number')
      return
    }

    if (!token) {
      toast.error('Invalid reset token')
      return
    }

    setLoading(true)
    try {
      await passwordResetApi.resetPassword(token, newPassword)
      toast.success('Password reset successfully!')
      setTimeout(() => navigate('/login'), 2000)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  if (tokenValid === null) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 animate-fade-in">
        <div className="w-full max-w-sm">
          <div className="panel">
            <div className="p-6 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-terminal-green border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="font-mono text-xs text-terminal-dim">Verifying reset token...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (tokenValid === false) {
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
              <span className="font-mono text-xs text-terminal-dim ml-2">auth.reset_password</span>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-center mb-6">
                <div className="w-12 h-12 bg-terminal-red rounded-full flex items-center justify-center">
                  <AlertCircle size={24} className="text-white" />
                </div>
              </div>

              <div className="text-center mb-6">
                <h1 className="font-display text-lg font-semibold text-terminal-text mb-2">
                  Invalid or Expired Link
                </h1>
                <p className="font-mono text-xs text-terminal-dim">
                  This password reset link is no longer valid.
                </p>
              </div>

              <div className="space-y-3">
                <Link to="/forgot-password" className="block w-full btn-secondary text-center py-2">
                  Request New Link
                </Link>
                
                <Link to="/login" className="block text-center">
                  <span className="font-mono text-xs text-terminal-green hover:text-terminal-text transition-colors">
                    ← Back to Login
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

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
            <span className="font-mono text-xs text-terminal-dim ml-2">auth.reset_password</span>
          </div>

          <div className="p-6">
            {/* Logo */}
            <div className="flex items-center justify-center mb-6">
              <div className="w-8 h-8 bg-terminal-green rounded-sm flex items-center justify-center">
                <Lock size={14} className="text-white" />
              </div>
            </div>

            {/* Header */}
            <div className="text-center mb-6">
              <h1 className="font-display text-lg font-semibold text-terminal-text mb-1">
                Reset Password
              </h1>
              <p className="font-mono text-xs text-terminal-dim">
                Create your new password
              </p>
              {email && (
                <p className="font-mono text-xs text-terminal-green mt-2">
                  for: {email}
                </p>
              )}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* New Password */}
              <div>
                <label className="block font-mono text-xs text-terminal-dim mb-1.5">
                  new password
                </label>
                <div className="relative">
                  <Lock size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-dim" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-8 pr-8 py-2 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-text placeholder-terminal-dim focus:outline-none focus:border-terminal-green focus:bg-terminal-surface"
                    placeholder="Enter new password"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-terminal-dim hover:text-terminal-text"
                  >
                    {showPassword ? <EyeOff size={12} /> : <Eye size={12} />}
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
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-8 pr-8 py-2 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-text placeholder-terminal-dim focus:outline-none focus:border-terminal-green focus:bg-terminal-surface"
                    placeholder="Confirm new password"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-terminal-dim hover:text-terminal-text"
                  >
                    {showConfirmPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                  </button>
                </div>
              </div>

              {/* Password Requirements */}
              <div className="p-3 bg-terminal-surface border border-terminal-border rounded-sm">
                <p className="font-mono text-xs text-terminal-dim mb-2">Password requirements:</p>
                <ul className="font-mono text-xs text-terminal-dim space-y-1">
                  <li>• At least 8 characters long</li>
                  <li>• Contains uppercase letter</li>
                  <li>• Contains lowercase letter</li>
                  <li>• Contains number</li>
                </ul>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary text-xs py-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin w-3 h-3 border border-current border-t-transparent rounded-full"></div>
                    Resetting...
                  </>
                ) : (
                  <>
                    <CheckCircle size={12} />
                    Reset Password
                  </>
                )}
              </button>
            </form>

            {/* Back to Login */}
            <div className="mt-6 text-center">
              <Link to="/login" className="font-mono text-xs text-terminal-green hover:text-terminal-text transition-colors">
                ← Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
