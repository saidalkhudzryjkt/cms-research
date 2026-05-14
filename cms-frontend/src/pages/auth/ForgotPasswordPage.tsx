import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { passwordResetApi } from '@/lib/api'
import toast from 'react-hot-toast'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email) {
      toast.error('Please enter your email address')
      return
    }

    setLoading(true)
    try {
      await passwordResetApi.forgotPassword(email)
      setEmailSent(true)
      toast.success('Password reset link sent!')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send reset link')
    } finally {
      setLoading(false)
    }
  }

  if (emailSent) {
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
              <span className="font-mono text-xs text-terminal-dim ml-2">auth.forgot_password</span>
            </div>

            <div className="p-6">
              {/* Success Icon */}
              <div className="flex items-center justify-center mb-6">
                <div className="w-12 h-12 bg-terminal-green rounded-full flex items-center justify-center">
                  <CheckCircle size={24} className="text-white" />
                </div>
              </div>

              {/* Header */}
              <div className="text-center mb-6">
                <h1 className="font-display text-lg font-semibold text-terminal-text mb-2">
                  Check Your Email
                </h1>
                <p className="font-mono text-xs text-terminal-dim">
                  We&apos;ve sent a password reset link to:
                </p>
                <p className="font-mono text-xs text-terminal-green mt-2">
                  {email}
                </p>
              </div>

              {/* Instructions */}
              <div className="mb-6 p-3 bg-terminal-surface border border-terminal-border rounded-sm">
                <p className="font-mono text-xs text-terminal-dim mb-2">Next steps:</p>
                <ul className="font-mono text-xs text-terminal-dim space-y-1">
                  <li>• Check your email inbox</li>
                  <li>• Click the reset link in the email</li>
                  <li>• Create a new password</li>
                  <li>• Link expires in 1 hour</li>
                </ul>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setEmail('');
                    setEmailSent(false);
                  }}
                  className="w-full btn-secondary text-xs py-2"
                >
                  Send Another Link
                </button>
                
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
            <span className="font-mono text-xs text-terminal-dim ml-2">auth.forgot_password</span>
          </div>

          <div className="p-6">
            {/* Logo */}
            <div className="flex items-center justify-center mb-6">
              <div className="w-8 h-8 bg-terminal-green rounded-sm flex items-center justify-center">
                <Mail size={14} className="text-white" />
              </div>
            </div>

            {/* Header */}
            <div className="text-center mb-6">
              <h1 className="font-display text-lg font-semibold text-terminal-text mb-1">
                Forgot Password
              </h1>
              <p className="font-mono text-xs text-terminal-dim">
                Enter your email to reset your password
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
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
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary text-xs py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>

            {/* Back to Login */}
            <div className="mt-6 text-center">
              <Link to="/login" className="inline-flex items-center gap-1 font-mono text-xs text-terminal-green hover:text-terminal-text transition-colors">
                <ArrowLeft size={12} />
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
