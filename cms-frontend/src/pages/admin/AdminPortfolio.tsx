import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Star, Globe, Lock } from "lucide-react";
import { portfolioApi } from "@/lib/api";
import { truncate } from "@/lib/utils";
import type { PortfolioItem, PortfolioType } from "@/types";
import toast from "react-hot-toast";

const TYPE_COLORS: Record<PortfolioType, string> = {
  project: "tag-cyan",
  research: "tag-purple",
  publication: "tag-amber",
  experiment: "tag-green",
};

export function AdminPortfolio() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-portfolio"],
    queryFn: () => portfolioApi.list(),
  });

  const items = Array.isArray(data?.data?.data) ? data.data.data : [];

  const deleteMut = useMutation({
    mutationFn: (id: string) => portfolioApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-portfolio"] });
      toast.success("Deleted");
    },
  });

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="font-mono text-xs text-terminal-green mb-0.5">
            // portfolio_manager
          </p>
          <h1 className="font-display text-xl font-bold text-terminal-text">
            Portfolio
          </h1>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="btn-primary text-xs px-3 py-2 flex items-center gap-2"
        >
          <Plus size={12} />
          new item
        </button>
      </div>

      {showForm && (
        <PortfolioForm
          item={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            qc.invalidateQueries({ queryKey: ["admin-portfolio"] });
          }}
        />
      )}

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="panel h-16 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="panel p-12 text-center">
          <p className="font-mono text-xs text-terminal-dim">
            no portfolio items_
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="panel p-4 group hover:border-terminal-green/40 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`tag ${TYPE_COLORS[item.type]}`}>
                    {item.type}
                  </span>
                  {item.featured && (
                    <Star size={11} className="text-terminal-amber" />
                  )}
                  {item.visibility === "private" ? (
                    <span className="tag-amber flex items-center gap-1">
                      <Lock size={9} />
                      private
                    </span>
                  ) : (
                    <span className="tag-green flex items-center gap-1">
                      <Globe size={9} />
                      public
                    </span>
                  )}
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setEditing(item);
                      setShowForm(true);
                    }}
                    className="text-terminal-cyan hover:text-terminal-green transition-colors"
                  >
                    <Edit size={13} />
                  </button>
                  <button
                    onClick={() =>
                      confirm("Delete?") && deleteMut.mutate(item.id)
                    }
                    className="text-terminal-dim hover:text-terminal-red transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <h3 className="font-display text-sm font-semibold text-terminal-text mb-1">
                {item.title}
              </h3>
              <p className="text-terminal-dim text-xs leading-4">
                {truncate(item.description, 100)}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {item.tags.slice(0, 3).map((t) => (
                  <span key={t} className="tag-muted">
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Inline form component
function PortfolioForm({
  item,
  onClose,
  onSaved,
}: {
  item: PortfolioItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Partial<PortfolioItem>>(
    item ?? {
      title: "",
      description: "",
      type: "project",
      visibility: "public",
      tags: [],
      links: [],
      featured: false,
      year: new Date().getFullYear(),
    },
  );
  const [tagInput, setTagInput] = useState("");

  const saveMut = useMutation({
    mutationFn: () =>
      item ? portfolioApi.update(item.id, form) : portfolioApi.create(form),
    onSuccess: () => {
      toast.success("Saved!");
      onSaved();
    },
    onError: () => toast.error("Save failed"),
  });

  return (
    <div className="panel mb-6 p-5 border-terminal-cyan/40 animate-slide-up">
      <div className="panel-header -mx-5 -mt-5 mb-4">
        <span className="font-mono text-xs">
          {item ? "edit portfolio item" : "new portfolio item"}
        </span>
        <button
          onClick={onClose}
          className="ml-auto text-terminal-dim hover:text-terminal-text"
        >
          ×
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="font-mono text-xs text-terminal-dim block mb-1">
            title *
          </label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-cmd"
            placeholder="Project title"
          />
        </div>
        <div>
          <label className="font-mono text-xs text-terminal-dim block mb-1">
            type
          </label>
          <select
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value as PortfolioType })
            }
            className="input-cmd"
          >
            {["project", "research", "publication", "experiment"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="font-mono text-xs text-terminal-dim block mb-1">
            description
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="input-cmd resize-none"
          />
        </div>
        <div>
          <label className="font-mono text-xs text-terminal-dim block mb-1">
            year
          </label>
          <input
            type="number"
            value={form.year}
            onChange={(e) => setForm({ ...form, year: +e.target.value })}
            className="input-cmd"
          />
        </div>
        <div>
          <label className="font-mono text-xs text-terminal-dim block mb-1">
            visibility
          </label>
          <select
            value={form.visibility}
            onChange={(e) =>
              setForm({ ...form, visibility: e.target.value as any })
            }
            className="input-cmd"
          >
            <option value="public">public</option>
            <option value="private">private</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="font-mono text-xs text-terminal-dim block mb-1">
            tags
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {(form.tags ?? []).map((t) => (
              <button
                key={t}
                onClick={() =>
                  setForm({ ...form, tags: form.tags!.filter((x) => x !== t) })
                }
                className="tag-muted"
              >
                #{t} ×
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setForm({ ...form, tags: [...(form.tags ?? []), tagInput] });
                  setTagInput("");
                }
              }}
              placeholder="add tag + enter"
              className="input-cmd text-xs py-1 flex-1"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="featured"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            className="accent-terminal-amber"
          />
          <label
            htmlFor="featured"
            className="font-mono text-xs text-terminal-dim cursor-pointer"
          >
            featured item
          </label>
        </div>
      </div>

      <div className="flex gap-2 mt-4 pt-4 border-t border-terminal-border">
        <button
          onClick={() => saveMut.mutate()}
          disabled={saveMut.isPending}
          className="btn-primary text-xs px-4 py-2"
        >
          {saveMut.isPending ? "saving..." : "save →"}
        </button>
        <button onClick={onClose} className="btn-secondary text-xs px-4 py-2">
          cancel
        </button>
      </div>
    </div>
  );
}
