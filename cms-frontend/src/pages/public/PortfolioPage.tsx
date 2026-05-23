import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ExternalLink, ArrowRight } from "lucide-react";
import { portfolioApi } from "@/lib/api";
import { truncate } from "@/lib/utils";

const TYPE_COLORS: Record<string, string> = {
  project: "tag-cyan",
  research: "tag-purple",
  publication: "tag-amber",
  experiment: "tag-green",
};

export function PortfolioPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["portfolio", "public"],
    queryFn: () => portfolioApi.list("public"),
  });

  const items = Array.isArray(data?.data?.data) ? data.data.data : [];
  const featured = items.filter((i) => i.featured);
  const rest = items.filter((i) => !i.featured);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-6">
        <p className="font-mono text-xs text-terminal-green mb-1">
          ~/portfolio $
        </p>
        <h1 className="font-display text-2xl font-bold text-terminal-text">
          Portfolio
        </h1>
        <p className="text-terminal-dim text-sm mt-1">
          Research, projects, and publications.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="panel h-48 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Featured */}
          {featured.length > 0 && (
            <div className="mb-8">
              <div className="font-mono text-xs text-terminal-dim mb-3">
                // featured
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {featured.map((item) => (
                  <div
                    key={item.id}
                    className="panel border-terminal-green/40 group hover:border-terminal-green transition-colors"
                  >
                    {item.coverImage && (
                      <div className="h-36 overflow-hidden border-b border-terminal-border">
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all opacity-70 group-hover:opacity-90"
                        />
                      </div>
                    )}
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`tag ${TYPE_COLORS[item.type]}`}>
                          {item.type}
                        </span>
                        <span className="font-mono text-xs text-terminal-dim">
                          {item.year}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-terminal-text group-hover:text-terminal-green transition-colors mb-2">
                        {item.title}
                      </h3>
                      <p className="text-terminal-dim text-xs leading-5 mb-3">
                        {truncate(item.description, 100)}
                      </p>
                      <div className="flex items-center gap-2">
                        {item.links.slice(0, 2).map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 font-mono text-xs text-terminal-cyan hover:text-terminal-green transition-colors"
                          >
                            <ExternalLink size={10} />
                            {link.label}
                          </a>
                        ))}
                        {item.articleId && (
                          <Link
                            to={`/articles/${item.articleId}`}
                            className="flex items-center gap-1 font-mono text-xs text-terminal-dim hover:text-terminal-text ml-auto"
                          >
                            read more <ArrowRight size={10} />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All */}
          <div>
            <div className="font-mono text-xs text-terminal-dim mb-3">
              // all projects
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rest.map((item) => (
                <div
                  key={item.id}
                  className="panel group hover:border-terminal-green/50 transition-colors p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`tag ${TYPE_COLORS[item.type]}`}>
                      {item.type}
                    </span>
                    <span className="font-mono text-xs text-terminal-dim">
                      {item.year}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-semibold text-terminal-text group-hover:text-terminal-green transition-colors mb-1">
                    {item.title}
                  </h3>
                  <p className="text-terminal-dim text-xs leading-5 mb-3">
                    {truncate(item.description, 80)}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 3).map((t) => (
                      <span key={t} className="tag-muted">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
