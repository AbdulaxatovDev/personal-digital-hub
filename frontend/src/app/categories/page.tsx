"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, Category } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ name: "", color: "#6366f1" });

  const load = async () => {
    try {
      const data = await api.get<Category[]>("/api/v1/categories");
      setCategories(data);
    } catch {
      toast.error("Kategoriyalarni yuklashda xatolik");
    }
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/api/v1/categories", form);
      toast.success("Kategoriya yaratildi");
      setDialogOpen(false);
      setForm({ name: "", color: "#6366f1" });
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik yuz berdi");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu kategoriyani o'chirmoqchimisiz?")) return;
    try {
      await api.delete(`/api/v1/categories/${id}`);
      toast.success("Kategoriya o'chirildi");
      await load();
    } catch {
      toast.error("Kategoriyani o'chirib bo'lmadi");
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-100">Kategoriyalar</h2>
          <p className="text-sm text-zinc-400 mt-1">Saytlaringizni tartibga soling</p>
        </div>
        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4" />
          Qo&apos;shish
        </Button>
      </div>

      {loading ? (
        <p className="text-center text-zinc-500 py-8">Yuklanmoqda...</p>
      ) : categories.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-zinc-500">Kategoriyalar yo&apos;q</p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {categories.map((cat) => (
            <Card key={cat.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="h-8 w-8 rounded-lg"
                  style={{ backgroundColor: cat.color + "33", border: `2px solid ${cat.color}` }}
                />
                <span className="font-medium text-zinc-200">{cat.name}</span>
              </div>
              {cat.user_id && (
                <button
                  onClick={() => handleDelete(cat.id)}
                  className="text-zinc-500 hover:text-red-400 p-1"
                  aria-label="O'chirish"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yangi kategoriya</DialogTitle>
            <DialogDescription>Kategoriya nomi va rangini tanlang</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-zinc-400 mb-1 block">Nomi</label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Masalan: Ish, AI, Dizayn"
              />
            </div>
            <div>
              <label className="text-sm text-zinc-400 mb-1 block">Rang</label>
              <Input
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="h-12 cursor-pointer"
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
