import { useQuery } from '@tanstack/react-query'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, FileText, Briefcase, ArrowRight } from 'lucide-react'
import { searchApi } from '@/lib/api'
import { ArticleCard } from '@/components/article/ArticleCard'
import { PortfolioCard } from '@/components/portfolio/PortfolioCard'

export function SearchResultsPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const type = (searchParams.get('type') as 'articles' | 'portfolio' | 'all') || 'all'
  const page = Number(searchParams.get('page')) || 1

  const { data, isLoading, error } = useQuery({
    queryKey: ['search', query, type, page],
    queryFn: () => searchApi.search({ q: query, type, page, limit: 10 }),
    enabled: query.length > 0,
  })

  const results = data?.data.data

  if (!query) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-14 animate-fade-in">
        <div className="text-center">
          <Search size={48} className="mx-auto text-terminal-dim mb-4" />
          <h1 className="font-display text-2xl font-bold text-terminal-text mb-2">
            Search Portal
          </h1>
          <p className="text-terminal-dim mb-6">
            Enter a search term to find articles, portfolio items, and more.
          </p>
          <div className="panel inline-block">
            <div className="p-4">
              <SearchBar placeholder="What are you looking for?" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-14 animate-fade-in">
        <div className="mb-6">
          <p className="font-mono text-xs text-terminal-green mb-1">
            $ searching for "{query}"_
          </p>
          <h1 className="font-display text-2xl font-bold text-terminal-text">Search Results</h1>
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="panel p-4 animate-pulse">
              <div className="h-4 bg-terminal-muted rounded-sm w-3/4 mb-2"></div>
              <div className="h-3 bg-terminal-muted rounded-sm w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-14 animate-fade-in">
        <div className="text-center">
          <p className="font-mono text-xs text-terminal-red mb-4">
            Error: Failed to load search results
          </p>
          <Link to="/" className="btn-primary">
            ← Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const hasArticles = results?.articles && results.articles.length > 0
  const hasPortfolio = results?.portfolio && results.portfolio.length > 0
  const hasResults = hasArticles || hasPortfolio

  return (
    <div className="max-w-4xl mx-auto px-6 py-14 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <p className="font-mono text-xs text-terminal-green mb-1">
          $ search results for "{query}"_ ({results?.total || 0} found)
        </p>
        <h1 className="font-display text-2xl font-bold text-terminal-text">Search Results</h1>
      </div>

      {/* Search bar */}
      <div className="mb-8">
        <SearchBar placeholder="Search again..." />
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 mb-6 border-b border-terminal-border">
        <Link
          to={`/search?q=${encodeURIComponent(query)}&type=all`}
          className={`px-3 py-2 font-mono text-xs border-b-2 transition-colors ${
            type === 'all'
              ? 'text-terminal-green border-terminal-green'
              : 'text-terminal-dim border-transparent hover:text-terminal-text'
          }`}
        >
          All
        </Link>
        <Link
          to={`/search?q=${encodeURIComponent(query)}&type=articles`}
          className={`px-3 py-2 font-mono text-xs border-b-2 transition-colors flex items-center gap-1 ${
            type === 'articles'
              ? 'text-terminal-green border-terminal-green'
              : 'text-terminal-dim border-transparent hover:text-terminal-text'
          }`}
        >
          <FileText size={12} />
          Articles
        </Link>
        <Link
          to={`/search?q=${encodeURIComponent(query)}&type=portfolio`}
          className={`px-3 py-2 font-mono text-xs border-b-2 transition-colors flex items-center gap-1 ${
            type === 'portfolio'
              ? 'text-terminal-green border-terminal-green'
              : 'text-terminal-dim border-transparent hover:text-terminal-text'
          }`}
        >
          <Briefcase size={12} />
          Portfolio
        </Link>
      </div>

      {/* No results */}
      {!hasResults && (
        <div className="text-center py-12">
          <Search size={48} className="mx-auto text-terminal-dim mb-4" />
          <h2 className="font-display text-lg font-semibold text-terminal-text mb-2">
            No results found
          </h2>
          <p className="text-terminal-dim mb-6">
            Try different keywords or browse our content.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/articles" className="btn-primary">
              Browse Articles
            </Link>
            <Link to="/portfolio" className="btn-secondary">
              Browse Portfolio
            </Link>
          </div>
        </div>
      )}

      {/* Results */}
      {hasResults && (
        <div className="space-y-8">
          {/* Articles */}
          {hasArticles && (type === 'all' || type === 'articles') && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <FileText size={16} className="text-terminal-cyan" />
                <h2 className="font-display text-lg font-semibold text-terminal-text">
                  Articles ({results.articles.length})
                </h2>
              </div>
              <div className="grid gap-4">
                {results.articles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            </div>
          )}

          {/* Portfolio */}
          {hasPortfolio && (type === 'all' || type === 'portfolio') && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Briefcase size={16} className="text-terminal-blue" />
                <h2 className="font-display text-lg font-semibold text-terminal-text">
                  Portfolio ({results.portfolio.length})
                </h2>
              </div>
              <div className="grid gap-4">
                {results.portfolio.map((item) => (
                  <PortfolioCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          )}

          {/* Load more */}
          {results?.hasMore && (
            <div className="text-center pt-4">
              <Link
                to={`/search?q=${encodeURIComponent(query)}&type=${type}&page=${page + 1}`}
                className="btn-secondary inline-flex items-center gap-2"
              >
                Load More
                <ArrowRight size={12} />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Import SearchBar component
import { SearchBar } from '@/components/search/SearchBar'
