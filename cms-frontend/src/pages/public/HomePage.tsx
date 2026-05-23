import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ArrowRight, FileText, Briefcase, FlaskConical } from 'lucide-react'
import { articleApi } from '@/lib/api'
import { ArticleCard } from '@/components/article/ArticleCard'

export function HomePage() {
  const { data } = useQuery({
    queryKey: ['articles', 'public-home'],
    queryFn: () => articleApi.list({ visibility: 'public', status: 'published', limit: 6 }),
  })

  const articles = Array.isArray(data?.data?.data) ? data?.data?.data : []

  return (
    <div className="max-w-5xl mx-auto px-6 py-14 animate-fade-in">

      {/* Hero */}
      <section className="mb-20">
        <div className="mb-6 inline-flex items-center gap-2 bg-terminal-muted border border-terminal-border rounded-full px-3 py-1">
          <span className="font-mono text-xs text-terminal-green">research</span>
          <span className="text-terminal-border">·</span>
          <span className="font-mono text-xs text-terminal-dim">documentation</span>
          <span className="text-terminal-border">·</span>
          <span className="font-mono text-xs text-terminal-dim">portfolio</span>
        </div>

        <h1 className="font-display text-5xl md:text-6xl font-semibold text-terminal-text leading-tight mb-5 tracking-tight">
          Where ideas become
          <span className="italic text-terminal-green"> documented</span>
        </h1>

        <p className="font-sans text-lg text-terminal-dim max-w-xl leading-relaxed mb-8">
          A personal collection of research articles, technical documentation,
          and portfolio work. Some content is private and requires authentication.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link to="/articles" className="btn-primary px-6 py-2.5 flex items-center gap-2 text-sm">
            Browse Articles
            <ArrowRight size={14} />
          </Link>
          <Link to="/portfolio" className="btn-secondary px-6 py-2.5 text-sm">
            View Portfolio
          </Link>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap gap-8 mt-10 pt-8 border-t border-terminal-border">
          {[
            { icon: FileText,     label: 'Articles',  value: '24+' },
            { icon: FlaskConical, label: 'Research',  value: '12+' },
            { icon: Briefcase,    label: 'Projects',  value: '8+'  },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-terminal-muted rounded-sm flex items-center justify-center">
                <s.icon size={14} className="text-terminal-green" />
              </div>
              <div>
                <div className="font-display text-xl font-semibold text-terminal-text leading-none">{s.value}</div>
                <div className="font-sans text-xs text-terminal-dim mt-0.5">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest articles */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-terminal-text">Latest Articles</h2>
            <p className="font-sans text-sm text-terminal-dim mt-1">Recently published research and notes</p>
          </div>
          <Link
            to="/articles"
            className="font-sans text-sm text-terminal-green hover:underline flex items-center gap-1"
          >
            View all <ArrowRight size={13} />
          </Link>
        </div>

        {articles.length === 0 ? (
          <div className="panel p-12 text-center">
            <p className="font-sans text-sm text-terminal-dim">No articles published yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
