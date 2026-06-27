"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Plus, Filter } from "lucide-react";
import { toast } from "sonner";
import { api, Note } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { NoteCard } from "@/components/note-card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

function NotesContent() {
  const searchParams = useSearchParams();
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(searchParams.get("action") === "add");
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [form, setForm] = useState({ title: "", content: "", tags: "" });

  const loadNotes = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const data = await api.get<Note[]>(`/api/v1/notes?${params}`);
      setNotes(data);
    } catch {
      toast.error("Eslatmalarni yuklashda xatolik");
    }
  };

  useEffect(() => {
    loadNotes().finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadNotes, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const pinned = notes.filter((n) => n.is_pinned);
  const recent = notes.filter((n) => !n.is_pinned);

  const openCreate = () => {
    setEditingNote(null);
    setForm({ title: "", content: "", tags: "" });
    setDialogOpen(true);
  };

  const openEdit = (note: Note) => {
    setEditingNote(note);
    setForm({ title: note.title, content: note.content || "", tags: note.tags || "" });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingNote) {
        await api.put(`/api/v1/notes/${editingNote.id}`, form);
        toast.success("Eslatma yangilandi");
      } else {
        await api.post("/api/v1/notes", form);
        toast.success("Eslatma yaratildi");
      }
      setDialogOpen(false);
      await loadNotes();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik yuz berdi");
    }
  };

  const handlePin = async (id: number) => {
    try {
      await api.post(`/api/v1/notes/${id}/pin`);
      await loadNotes();
      toast.success("Eslatma holati o'zgartirildi");
    } catch {
      toast.error("Xatolik yuz berdi");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu eslatmani o'chirmoqchimisiz?")) return;
    try {
      await api.delete(`/api/v1/notes/${id}`);
      await loadNotes();
      toast.success("Eslatma o'chirildi");
    } catch {
      toast.error("Xatolik yuz berdi");
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-4 space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
        <Input
          placeholder="Barcha eslatmalardan qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-600 hidden sm:block">
          ⌘K
        </kbd>
      </div>

      {loading ? (
        <p className="text-center text-zinc-500 py-8">Yuklanmoqda...</p>
      ) : (
        <>
          {pinned.length > 0 && (
            <section>
              <h3 className="text-sm font-medium text-zinc-300 mb-3 flex items-center gap-1.5">
                📌 Qadalganlar
              </h3>
              <div className="space-y-3">
                {pinned.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onEdit={openEdit}
                    onPin={handlePin}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-zinc-300">Oxirgilar</h3>
              <button className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300">
                <Filter className="h-3.5 w-3.5" />
                Saralash
              </button>
            </div>
            {recent.length === 0 && pinned.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-zinc-500 mb-4">Eslatmalar yo&apos;q</p>
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" />
                  Yangi eslatma
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recent.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onEdit={openEdit}
                    onPin={handlePin}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <button
        onClick={openCreate}
        className="fixed bottom-24 right-4 z-40 h-14 w-14 rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center hover:bg-indigo-500 transition-colors"
        aria-label="Yangi eslatma"
      >
        <Plus className="h-6 w-6" />
      </button>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingNote ? "Eslatmani tahrirlash" : "Yangi eslatma"}</DialogTitle>
            <DialogDescription>
              {editingNote ? "Eslatma ma'lumotlarini o'zgartiring" : "Yangi eslatma yarating"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-zinc-400 mb-1 block">Sarlavha</label>
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Eslatma sarlavhasi"
              />
            </div>
            <div>
              <label className="text-sm text-zinc-400 mb-1 block">Mazmun</label>
              <Textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Eslatma matni..."
                className="min-h-[200px]"
              />
            </div>
            <div>
              <label className="text-sm text-zinc-400 mb-1 block">Teglar (vergul bilan)</label>
              <Input
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="Ish, Dizayn, AI"
              />
            </div>
            <Button type="submit" className="w-full">
              {editingNote ? "Yangilash" : "Saqlash"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function NotesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-zinc-500">Yuklanmoqda...</div>}>
      <NotesContent />
    </Suspense>
  );
}
