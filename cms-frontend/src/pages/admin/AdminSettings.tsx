import { useState } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { Save, Shield, User, Globe } from 'lucide-react'
import toast from 'react-hot-toast'

export function AdminSettings() {
  const { user } = useAuthStore()
  const [siteTitle, setSiteTitle] = useState('CMD Research Portal')
  const [siteDesc, setSiteDesc] = useState('Research articles, documentation & portfolio')

  return (
    <div className="p-6 animate-fade-in max-w-2xl">
      <div className="mb-6">
        <p className="font-mono text-xs text-terminal-green mb-0.5">// settings</p>
        <h1 className="font-display text-xl font-bold text-terminal-text">Settings</h1>
      </div>

      {/* Site settings */}
      <div className="panel mb-5">
        <div className="panel-header">
          <Globe size={12} />
          <span>site configuration</span>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="font-mono text-xs text-terminal-dim block mb-1">site title</label>
            <input value={siteTitle} onChange={(e) => setSiteTitle(e.target.value)} className="input-cmd" />
          </div>
          <div>
            <label className="font-mono text-xs text-terminal-dim block mb-1">description</label>
            <input value={siteDesc} onChange={(e) => setSiteDesc(e.target.value)} className="input-cmd" />
          </div>
          <button onClick={() => toast.success('Settings saved')} className="btn-primary text-xs px-4 py-2 flex items-center gap-2">
            <Save size={12} />save settings
          </button>
        </div>
      </div>

      {/* Account */}
      <div className="panel mb-5">
        <div className="panel-header">
          <User size={12} />
          <span>account</span>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3 pb-3 border-b border-terminal-border">
            <div className="w-10 h-10 bg-terminal-green/20 flex items-center justify-center font-mono text-sm font-bold text-terminal-green">
              {user?.username.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-mono text-sm text-terminal-text">{user?.username}</p>
              <p className="font-mono text-xs text-terminal-dim">{user?.email}</p>
            </div>
            <span className="tag-purple ml-auto">{user?.role}</span>
          </div>
          <div>
            <label className="font-mono text-xs text-terminal-dim block mb-1">new password</label>
            <input type="password" placeholder="••••••••" className="input-cmd" />
          </div>
          <button className="btn-secondary text-xs px-4 py-2">change password</button>
        </div>
      </div>

      {/* Security */}
      <div className="panel">
        <div className="panel-header">
          <Shield size={12} />
          <span>security</span>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs text-terminal-text">JWT Token Expiry</p>
              <p className="font-mono text-xs text-terminal-dim">7 days</p>
            </div>
            <span className="tag-green">active</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs text-terminal-text">Private Articles</p>
              <p className="font-mono text-xs text-terminal-dim">Require authentication</p>
            </div>
            <span className="tag-green">enabled</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs text-terminal-text">Block-level Locking</p>
              <p className="font-mono text-xs text-terminal-dim">Lock specific content blocks</p>
            </div>
            <span className="tag-green">enabled</span>
          </div>
        </div>
      </div>
    </div>
  )
}
