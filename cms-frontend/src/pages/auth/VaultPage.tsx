import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { articleApi } from "@/lib/api";
import { ArticleCard } from "@/components/article/ArticleCard";

export function VaultPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["articles", "private"],
    queryFn: () =>
      articleApi.list({ visibility: "private", status: "published" }),
  });

  const articles = Array.isArray(data?.data?.data) ? data.data.data : [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Lock size={14} className="text-terminal-amber" />
          <p className="font-mono text-xs text-terminal-amber">
            ~/vault $ [authenticated]
          </p>
        </div>
        <h1 className="font-display text-2xl font-bold text-terminal-text">
          Private Vault
        </h1>
        <p className="text-terminal-dim text-sm mt-1">
          Your private research and notes. Not publicly indexed.
        </p>
      </div>

      {/* Warning banner */}
      <div className="border border-terminal-amber/30 bg-terminal-amber/5 p-3 mb-6 flex items-start gap-2">
        <Lock size={12} className="text-terminal-amber mt-0.5 flex-shrink-0" />
        <p className="font-mono text-xs text-terminal-amber">
          These articles are private. Some blocks within articles may have
          additional content locks.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="panel h-56 animate-pulse" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="panel p-12 text-center">
          <p className="font-mono text-xs text-terminal-dim">
            <span className="text-terminal-green">$</span> vault is empty_
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              showPrivateIndicator
            />
          ))}
        </div>
      )}
    </div>
  );
}
