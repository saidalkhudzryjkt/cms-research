import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { User, Mail, Lock, Camera, Save, Eye, EyeOff } from 'lucide-react'
import { authApi, userApi } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import toast from 'react-hot-toast'

export function ProfileSettingsPage() {
  const queryClient = useQueryClient()
  const { user, setUser } = useAuthStore()
  
  // Profile form state
  const [username, setUsername] = useState(user?.username || '')
  const [email, setEmail] = useState(user?.email || '')
  const [avatar, setAvatar] = useState(user?.avatar || '')
  
  // Password form state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Profile update mutation
  const profileUpdateMutation = useMutation({
    mutationFn: userApi.updateProfile,
    onSuccess: (response) => {
      const updatedUser = response.data.data
      setUser(updatedUser)
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
      toast.success('Profile updated successfully')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    },
  })

  // Password update mutation
  const passwordUpdateMutation = useMutation({
    mutationFn: userApi.updatePassword,
    onSuccess: () => {
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Password updated successfully')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update password')
    },
  })

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const updates: any = {}
    if (username !== user?.username) updates.username = username
    if (email !== user?.email) updates.email = email
    if (avatar !== user?.avatar) updates.avatar = avatar

    if (Object.keys(updates).length === 0) {
      toast.error('No changes to save')
      return
    }

    profileUpdateMutation.mutate(updates)
  }

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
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

    passwordUpdateMutation.mutate({
      currentPassword,
      newPassword,
    })
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-14 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <p className="font-mono text-xs text-terminal-green mb-1">
          $ profile settings_
        </p>
        <h1 className="font-display text-2xl font-bold text-terminal-text">Profile Settings</h1>
        <p className="text-terminal-dim text-sm mt-1">
          Manage your account information and security settings
        </p>
      </div>

      <div className="space-y-8">
        {/* Profile Information */}
        <div className="panel">
          <div className="panel-header">
            <div className="flex items-center gap-2">
              <User size={14} className="text-terminal-green" />
              <span className="font-mono text-xs text-terminal-green">profile.info</span>
            </div>
          </div>
          
          <form onSubmit={handleProfileSubmit} className="p-6 space-y-4">
            {/* Avatar */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-terminal-green rounded-sm flex items-center justify-center">
                <span className="text-white font-display text-xl">
                  {username.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                <label className="block font-mono text-xs text-terminal-dim mb-1.5">
                  avatar url
                </label>
                <div className="relative">
                  <Camera size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-dim" />
                  <input
                    type="url"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-text placeholder-terminal-dim focus:outline-none focus:border-terminal-green focus:bg-terminal-surface"
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>
              </div>
            </div>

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
                />
              </div>
            </div>

            {/* Role (read-only) */}
            <div>
              <label className="block font-mono text-xs text-terminal-dim mb-1.5">
                role
              </label>
              <input
                type="text"
                value={user?.role || ''}
                readOnly
                className="w-full px-3 py-2 bg-terminal-surface border border-terminal-border rounded-sm font-mono text-xs text-terminal-dim"
                placeholder="Role"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={profileUpdateMutation.isPending}
              className="btn-primary text-xs px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Save size={12} />
              {profileUpdateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Password Change */}
        <div className="panel">
          <div className="panel-header">
            <div className="flex items-center gap-2">
              <Lock size={14} className="text-terminal-amber" />
              <span className="font-mono text-xs text-terminal-amber">security.password</span>
            </div>
          </div>
          
          <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
            {/* Current Password */}
            <div>
              <label className="block font-mono text-xs text-terminal-dim mb-1.5">
                current password
              </label>
              <div className="relative">
                <Lock size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-dim" />
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full pl-8 pr-8 py-2 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-text placeholder-terminal-dim focus:outline-none focus:border-terminal-green focus:bg-terminal-surface"
                  placeholder="Enter current password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-terminal-dim hover:text-terminal-text"
                >
                  {showCurrentPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block font-mono text-xs text-terminal-dim mb-1.5">
                new password
              </label>
              <div className="relative">
                <Lock size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-dim" />
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-8 pr-8 py-2 bg-terminal-muted border border-terminal-border rounded-sm font-mono text-xs text-terminal-text placeholder-terminal-dim focus:outline-none focus:border-terminal-green focus:bg-terminal-surface"
                  placeholder="Enter new password"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-terminal-dim hover:text-terminal-text"
                >
                  {showNewPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block font-mono text-xs text-terminal-dim mb-1.5">
                confirm new password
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
              disabled={passwordUpdateMutation.isPending}
              className="btn-primary text-xs px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Lock size={12} />
              {passwordUpdateMutation.isPending ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
