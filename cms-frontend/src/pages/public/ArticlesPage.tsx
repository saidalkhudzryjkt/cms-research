import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Filter } from "lucide-react";
import { articleApi } from "@/lib/api";
import { ArticleCard } from "@/components/article/ArticleCard";
import type { ArticleCategory } from "@/types";
import { CATEGORY_LABELS } from "@/lib/utils";

const categories: { value: ArticleCategory | "all"; label: string }[] = [
  { value: "all", label: "all" },
  { value: "research", label: "research" },
  { value: "documentation", label: "docs" },
  { value: "portfolio", label: "portfolio" },
  { value: "blog", label: "blog" },
  { value: "note", label: "note" },
];

export function ArticlesPage() {
  const [category, setCategory] = useState<ArticleCategory | "all">("all");
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["articles", "public", category, search],
    queryFn: () =>
      articleApi.list({
        visibility: "public",
        status: "published",
        category: category === "all" ? undefined : category,
        search: search || undefined,
      }),
  });

  const articles = Array.isArray(data?.data?.data) ? data.data.data : [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <p className="font-mono text-xs text-terminal-green mb-1">
          ~/articles $
        </p>
        <h1 className="font-display text-2xl font-bold text-terminal-text">
          Articles
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-dim"
          />
          <input
            type="text"
            placeholder="search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-cmd pl-8"
          />
        </div>

        {/* Category tabs */}
        <div className="flex items-center gap-1 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`font-mono text-xs px-3 py-1.5 border transition-colors ${
                category === cat.value
                  ? "border-terminal-green text-terminal-green bg-terminal-green/10"
                  : "border-terminal-border text-terminal-dim hover:border-terminal-text hover:text-terminal-text"
              }`}
            >
              ./{cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="font-mono text-xs text-terminal-dim mb-4">
        <span className="text-terminal-green">$</span> found {articles.length}{" "}
        result{articles.length !== 1 ? "s" : ""}_
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="panel h-56 animate-pulse" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="panel p-12 text-center">
          <p className="font-mono text-xs text-terminal-dim">
            <span className="text-terminal-green">$</span> no results found_
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
