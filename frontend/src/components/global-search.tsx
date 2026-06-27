"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Globe, Bot, FileText, X } from "lucide-react";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { api, SearchResult } from "@/lib/api";

type GlobalSearchProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (q: string) => {
    if (q.length < 1) {
      setResults(null);
      return;
    }
    setLoading(true);
    try {
      const data = await api.get<SearchResult>(`/api/v1/search?q=${encodeURIComponent(q)}`);
      setResults(data);
    } catch {
      setResults(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), 300);
    return () => clearTimeout(timer);
  }, [query, search]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults(null);
    }
  }, [open]);

  const totalResults =
    (results?.websites.length || 0) +
    (results?.ai_tools.length || 0) +
    (results?.notes.length || 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Global qidiruv</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            placeholder="Saytlar, AI vositalar, eslatmalar..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 mt-2">
          {loading && <p className="text-sm text-zinc-500 text-center py-4">Qidirilmoqda...</p>}

          {!loading && query && totalResults === 0 && (
            <p className="text-sm text-zinc-500 text-center py-4">Natija topilmadi</p>
          )}

          {results && results.websites.length > 0 && (
            <section>
              <h3 className="text-xs font-medium text-zinc-500 uppercase mb-2 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" /> Saytlar
              </h3>
              <div className="space-y-1">
                {results.websites.map((site) => (
                  <Link
                    key={site.id}
                    href="/websites"
                    onClick={() => onOpenChange(false)}
                    className="block rounded-xl p-3 hover:bg-zinc-800 transition-colors"
                  >
                    <p className="text-sm font-medium text-zinc-200">{site.name}</p>
                    <p className="text-xs text-zinc-500 truncate">{site.url}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results && results.ai_tools.length > 0 && (
            <section>
              <h3 className="text-xs font-medium text-zinc-500 uppercase mb-2 flex items-center gap-1.5">
                <Bot className="h-3.5 w-3.5" /> AI vositalar
              </h3>
              <div className="space-y-1">
                {results.ai_tools.map((tool) => (
                  <a
                    key={tool.id}
                    href={tool.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onOpenChange(false)}
                    className="block rounded-xl p-3 hover:bg-zinc-800 transition-colors"
                  >
                    <p className="text-sm font-medium text-zinc-200">{tool.name}</p>
                    <p className="text-xs text-zinc-500 truncate">{tool.description}</p>
                  </a>
                ))}
              </div>
            </section>
          )}

          {results && results.notes.length > 0 && (
            <section>
              <h3 className="text-xs font-medium text-zinc-500 uppercase mb-2 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" /> Eslatmalar
              </h3>
              <div className="space-y-1">
                {results.notes.map((note) => (
                  <Link
                    key={note.id}
                    href="/notes"
                    onClick={() => onOpenChange(false)}
                    className="block rounded-xl p-3 hover:bg-zinc-800 transition-colors"
                  >
                    <p className="text-sm font-medium text-zinc-200">{note.title}</p>
                    <p className="text-xs text-zinc-500 truncate">{note.content}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
