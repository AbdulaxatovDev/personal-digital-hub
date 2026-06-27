"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  Users,
  Globe,
  Bot,
  FileText,
  FolderOpen,
  Settings,
  ArrowLeft,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { api, DashboardStats, User, AITool, Website, Setting } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Tab = "stats" | "users" | "websites" | "ai" | "settings";

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("stats");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [aiTools, setAITools] = useState<AITool[]>([]);
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role !== "admin") {
      router.push("/");
      return;
    }
    loadTab("stats");
  }, [user, router]);

  const loadTab = async (t: Tab) => {
    setTab(t);
    setLoading(true);
    try {
      switch (t) {
        case "stats":
          setStats(await api.get<DashboardStats>("/api/v1/admin/stats"));
          break;
        case "users":
          setUsers(await api.get<User[]>("/api/v1/admin/users"));
          break;
        case "websites":
          setWebsites(await api.get<Website[]>("/api/v1/admin/websites"));
          break;
        case "ai":
          setAITools(await api.get<AITool[]>("/api/v1/admin/ai-tools"));
          break;
        case "settings":
          setSettings(await api.get<Setting[]>("/api/v1/admin/settings"));
          break;
      }
    } catch {
      toast.error("Ma'lumotlarni yuklashda xatolik");
    } finally {
      setLoading(false);
    }
  };

  const toggleUserActive = async (id: number) => {
    try {
      await api.patch(`/api/v1/admin/users/${id}/toggle-active`);
      setUsers(await api.get<User[]>("/api/v1/admin/users"));
      toast.success("Foydalanuvchi holati o'zgartirildi");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik");
    }
  };

  const deleteAITool = async (id: number) => {
    if (!confirm("O'chirmoqchimisiz?")) return;
    try {
      await api.delete(`/api/v1/admin/ai-tools/${id}`);
      setAITools(await api.get<AITool[]>("/api/v1/admin/ai-tools"));
      toast.success("O'chirildi");
    } catch {
      toast.error("Xatolik yuz berdi");
    }
  };

  const tabs = [
    { id: "stats" as Tab, label: "Statistika", icon: FolderOpen },
    { id: "users" as Tab, label: "Foydalanuvchilar", icon: Users },
    { id: "websites" as Tab, label: "Saytlar", icon: Globe },
    { id: "ai" as Tab, label: "AI vositalar", icon: Bot },
    { id: "settings" as Tab, label: "Sozlamalar", icon: Settings },
  ];

  if (!user || user.role !== "admin") return null;

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-xl px-4 py-3">
        <div className="mx-auto max-w-4xl flex items-center gap-3">
          <Link href="/" className="text-zinc-400 hover:text-zinc-100">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-lg font-semibold text-zinc-100">Admin panel</h1>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-4">
        <div className="flex gap-2 overflow-x-auto pb-4 mb-4">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => loadTab(id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors",
                tab === id ? "bg-indigo-600 text-white" : "bg-zinc-800 text-zinc-400 hover:text-zinc-200",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-center text-zinc-500 py-12">Yuklanmoqda...</p>
        ) : (
          <>
            {tab === "stats" && stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Jami saytlar", value: stats.total_websites, icon: Globe },
                  { label: "Faol eslatmalar", value: stats.active_notes, icon: FileText },
                  { label: "AI vositalar", value: stats.ai_tools_used, icon: Bot },
                  { label: "Kategoriyalar", value: stats.total_categories, icon: FolderOpen },
                ].map(({ label, value, icon: Icon }) => (
                  <Card key={label} className="p-4">
                    <Icon className="h-5 w-5 text-indigo-400 mb-2" />
                    <p className="text-2xl font-bold text-zinc-100">{value}</p>
                    <p className="text-xs text-zinc-500">{label}</p>
                  </Card>
                ))}
              </div>
            )}

            {tab === "users" && (
              <div className="space-y-2">
                {users.map((u) => (
                  <Card key={u.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-zinc-100">{u.full_name}</p>
                      <p className="text-sm text-zinc-400">{u.email}</p>
                      <span className={cn("text-xs", u.is_active ? "text-green-400" : "text-red-400")}>
                        {u.is_active ? "Faol" : "Nofaol"}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant={u.is_active ? "destructive" : "default"}
                      onClick={() => toggleUserActive(u.id)}
                    >
                      {u.is_active ? "Bloklash" : "Faollashtirish"}
                    </Button>
                  </Card>
                ))}
              </div>
            )}

            {tab === "websites" && (
              <div className="space-y-2">
                {websites.map((w) => (
                  <Card key={w.id} className="p-4">
                    <p className="font-medium text-zinc-100">{w.name}</p>
                    <p className="text-sm text-zinc-400 truncate">{w.url}</p>
                  </Card>
                ))}
              </div>
            )}

            {tab === "ai" && (
              <div className="space-y-2">
                {aiTools.map((tool) => (
                  <Card key={tool.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-zinc-100">{tool.name}</p>
                      <p className="text-sm text-zinc-400">{tool.rating} ★</p>
                    </div>
                    <button
                      onClick={() => deleteAITool(tool.id)}
                      className="text-zinc-500 hover:text-red-400 p-2"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </Card>
                ))}
              </div>
            )}

            {tab === "settings" && (
              <div className="space-y-2">
                {settings.map((s) => (
                  <Card key={s.id} className="p-4">
                    <p className="font-medium text-zinc-100">{s.key}</p>
                    <p className="text-sm text-zinc-400">{s.value}</p>
                    {s.description && <p className="text-xs text-zinc-600 mt-1">{s.description}</p>}
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
