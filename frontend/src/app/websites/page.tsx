"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Plus } from "lucide-react";
import { toast } from "sonner";
import { api, Website, Category } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { WebsiteCard } from "@/components/website-card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { WEBSITE_FILTER_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

function WebsitesContent() {
  const searchParams = useSearchParams();
  const [websites, setWebsites] = useState<Website[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(searchParams.get("action") === "add");
  const [form, setForm] = useState({
    name: "",
    url: "",
    description: "",
    rating: 0,
    category_id: "",
  });

  const loadWebsites = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const data = await api.get<Website[]>(`/api/v1/websites?${params}`);
      setWebsites(data);
    } catch {
      toast.error("Saytlarni yuklashda xatolik");
    }
  };

  useEffect(() => {
    Promise.all([
      loadWebsites(),
      api.get<Category[]>("/api/v1/categories"),
    ])
      .then(([, cats]) => setCategories(cats))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadWebsites, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const filtered = websites.filter((w) => {
    if (filter === "all") return true;
    if (filter === "ai") return w.category?.name === "AI";
    if (filter === "work") return w.category?.name === "Ish";
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/api/v1/websites", {
        ...form,
        category_id: form.category_id ? Number(form.category_id) : null,
        rating: Number(form.rating),
      });
      toast.success("Sayt muvaffaqiyatli qo'shildi");
      setDialogOpen(false);
      setForm({ name: "", url: "", description: "", rating: 0, category_id: "" });
      await loadWebsites();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik yuz berdi");
    }
  };

  const handleFavorite = async (id: number) => {
    try {
      await api.post(`/api/v1/websites/${id}/favorite`);
      await loadWebsites();
    } catch {
      toast.error("Xatolik yuz berdi");
    }
  };

  const handleOpen = async (id: number) => {
    try {
      await api.post(`/api/v1/websites/${id}/open`);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-4 space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-zinc-100">Saqlanganlar ombori</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Sizning saralangan raqamli manzillaringiz to&apos;plami.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
        <Input
          placeholder="Veb-saytlar, teglar yoki tavsiflarni qidirish"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {WEBSITE_FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
              filter === opt.value
                ? "bg-indigo-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-200",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-center text-zinc-500 py-8">Yuklanmoqda...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-zinc-500 mb-4">Saytlar topilmadi</p>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            Sayt qo&apos;shish
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((site) => (
            <WebsiteCard
              key={site.id}
              website={site}
              onFavorite={handleFavorite}
              onOpen={handleOpen}
            />
          ))}
        </div>
      )}

      <button
        onClick={() => setDialogOpen(true)}
        className="fixed bottom-24 right-4 z-40 h-14 w-14 rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center hover:bg-indigo-500 transition-colors"
        aria-label="Sayt qo'shish"
      >
        <Plus className="h-6 w-6" />
      </button>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yangi sayt qo&apos;shish</DialogTitle>
            <DialogDescription>Sayt ma&apos;lumotlarini kiriting</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-zinc-400 mb-1 block">Nomi</label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Sayt nomi"
              />
            </div>
            <div>
              <label className="text-sm text-zinc-400 mb-1 block">URL manzil</label>
              <Input
                required
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://example.com"
              />
            </div>
            <div>
              <label className="text-sm text-zinc-400 mb-1 block">Tavsif</label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Sayt haqida qisqacha..."
              />
            </div>
            <div>
              <label className="text-sm text-zinc-400 mb-1 block">Kategoriya</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="flex h-11 w-full rounded-xl border border-zinc-700/60 bg-zinc-900/80 px-4 text-sm text-zinc-100"
              >
                <option value="">Kategoriyasiz</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm text-zinc-400 mb-1 block">Reyting (0-5)</label>
              <Input
                type="number"
                min={0}
                max={5}
                step={0.5}
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
              />
            </div>
            <Button type="submit" className="w-full">
              Saqlash
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function WebsitesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-zinc-500">Yuklanmoqda...</div>}>
      <WebsitesContent />
    </Suspense>
  );
}
