import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { FileText, Globe, Lock, Eye, Briefcase, Plus, Edit, Users, TrendingUp, HardDrive, Activity } from 'lucide-react'
import { statsApi } from '@/lib/api'
import { formatRelative, formatBytes } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'

export function AdminDashboard() {
  const { user } = useAuthStore()
  const { data } = useQuery({
    queryKey: ['stats', 'dashboard'],
    queryFn: () => statsApi.dashboard(),
  })

  const stats = data?.data.data

  const statCards = [
    { label: 'Total Articles', value: stats?.totalArticles ?? 0, icon: FileText, color: 'text-terminal-cyan' },
    { label: 'Published', value: stats?.publishedArticles ?? 0, icon: Globe, color: 'text-terminal-green' },
    { label: 'Private', value: stats?.privateArticles ?? 0, icon: Lock, color: 'text-terminal-amber' },
    { label: 'Total Views', value: stats?.totalViews ?? 0, icon: Eye, color: 'text-terminal-purple' },
    { label: 'Portfolio', value: stats?.totalPortfolioItems ?? 0, icon: Briefcase, color: 'text-terminal-blue' },
  ]

  return (
    <div className="p-6 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <p className="font-mono text-xs text-terminal-green mb-1">
          $ welcome back, {user?.username}_
        </p>
        <h1 className="font-display text-xl font-bold text-terminal-text">Dashboard</h1>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {statCards.map((s) => (
          <div key={s.label} className="panel p-4">
            <div className="flex items-center justify-between mb-2">
              <s.icon size={14} className={s.color} />
            </div>
            <div className={`font-mono text-2xl font-bold ${s.color} mb-1`}>
              {s.value.toLocaleString()}
            </div>
            <div className="font-mono text-xs text-terminal-dim">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {/* Users Stats */}
        <div className="panel p-4">
          <div className="flex items-center gap-2 mb-3">
            <Users size={14} className="text-terminal-green" />
            <span className="font-mono text-xs text-terminal-green">users</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-mono text-xs text-terminal-dim">Total Users</span>
              <span className="font-mono text-xs text-terminal-text">{stats?.totalUsers ?? 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-mono text-xs text-terminal-dim">Active Users</span>
              <span className="font-mono text-xs text-terminal-green">{stats?.activeUsers ?? 0}</span>
            </div>
          </div>
        </div>

        {/* Growth Stats */}
        <div className="panel p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={14} className="text-terminal-cyan" />
            <span className="font-mono text-xs text-terminal-cyan">growth (7d)</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-mono text-xs text-terminal-dim">New Articles</span>
              <span className="font-mono text-xs text-terminal-text">{stats?.growth?.articlesLast7Days ?? 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-mono text-xs text-terminal-dim">New Views</span>
              <span className="font-mono text-xs text-terminal-text">{stats?.growth?.viewsLast7Days ?? 0}</span>
            </div>
          </div>
        </div>

        {/* Media Stats */}
        <div className="panel p-4">
          <div className="flex items-center gap-2 mb-3">
            <HardDrive size={14} className="text-terminal-purple" />
            <span className="font-mono text-xs text-terminal-purple">media</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-mono text-xs text-terminal-dim">Total Files</span>
              <span className="font-mono text-xs text-terminal-text">{stats?.media?.totalFiles ?? 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-mono text-xs text-terminal-dim">Storage Used</span>
              <span className="font-mono text-xs text-terminal-text">{formatBytes(stats?.media?.totalSize ?? 0)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Categories & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Top Categories */}
        {stats?.categories && stats.categories.length > 0 && (
          <div className="panel">
            <div className="panel-header">
              <span className="font-mono text-xs text-terminal-green">categories</span>
            </div>
            <div className="p-4">
              <div className="space-y-2">
                {stats.categories.slice(0, 5).map((category) => (
                  <div key={category.id} className="flex justify-between items-center py-1">
                    <span className="font-mono text-xs text-terminal-text">{category.name}</span>
                    <span className="font-mono text-xs text-terminal-dim">{category.articleCount} articles</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {stats?.recentActivity && stats.recentActivity.length > 0 && (
          <div className="panel">
            <div className="panel-header">
              <span className="font-mono text-xs text-terminal-amber">recent_activity</span>
            </div>
            <div className="p-4">
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {stats.recentActivity.slice(0, 8).map((activity) => (
                  <div key={activity.id} className="flex justify-between items-center py-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-terminal-dim">{activity.action}</span>
                      <span className="font-mono text-terminal-text">{activity.entity}</span>
                    </div>
                    <span className="font-mono text-terminal-dim">
                      {formatRelative(activity.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="mb-6">
        <p className="font-mono text-xs text-terminal-dim mb-3">// quick_actions</p>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/editor/new" className="btn-primary text-xs px-4 py-2 flex items-center gap-2">
            <Plus size={12} />
            new article
          </Link>
          <Link to="/admin/articles" className="btn-secondary text-xs px-4 py-2 flex items-center gap-2">
            <Edit size={12} />
            manage articles
          </Link>
          <Link to="/admin/portfolio" className="btn-secondary text-xs px-4 py-2 flex items-center gap-2">
            <Briefcase size={12} />
            manage portfolio
          </Link>
          <Link to="/admin/media" className="btn-secondary text-xs px-4 py-2 flex items-center gap-2">
            manage media
          </Link>
        </div>
      </div>

      {/* Recent articles */}
      <div>
        <p className="font-mono text-xs text-terminal-dim mb-3">// recent_articles</p>
        <div className="panel">
          <table className="w-full">
            <thead>
              <tr className="border-b border-terminal-border">
                <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim">title</th>
                <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim hidden md:table-cell">category</th>
                <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim hidden lg:table-cell">visibility</th>
                <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim">status</th>
                <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim hidden md:table-cell">updated</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {(stats?.recentArticles ?? []).map((article) => (
                <tr key={article.id} className="border-b border-terminal-border last:border-0 hover:bg-terminal-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-sans text-sm text-terminal-text line-clamp-1">{article.title}</span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="tag-muted">{article.category}</span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {article.visibility === 'private' ? (
                      <span className="tag-amber flex items-center gap-1 w-fit">
                        <Lock size={9} />private
                      </span>
                    ) : (
                      <span className="tag-green flex items-center gap-1 w-fit">
                        <Globe size={9} />public
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`tag-${article.status === 'published' ? 'green' : article.status === 'draft' ? 'amber' : 'muted'}`}>
                      {article.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell font-mono text-xs text-terminal-dim">
                    {formatRelative(article.updatedAt)}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/admin/editor/${article.id}`}
                      className="font-mono text-xs text-terminal-cyan hover:text-terminal-green transition-colors"
                    >
                      edit →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
