"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Globe,
  FileText,
  Bot,
  TrendingUp,
  Minus,
  Link2,
  PenSquare,
  MoreHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { api, DashboardStats, Website } from "@/lib/api";
import { getGreeting } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WebsiteCard } from "@/components/website-card";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<Website[]>([]);
  const [favorites, setFavorites] = useState<Website[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<DashboardStats>("/api/v1/dashboard/stats"),
      api.get<Website[]>("/api/v1/websites/recent?limit=6"),
      api.get<Website[]>("/api/v1/websites/favorites"),
    ])
      .then(([s, r, f]) => {
        setStats(s);
        setRecent(r);
        setFavorites(f);
      })
      .catch(() => toast.error("Ma'lumotlarni yuklashda xatolik"))
      .finally(() => setLoading(false));
  }, []);

  const handleFavorite = async (id: number) => {
    try {
      await api.post(`/api/v1/websites/${id}/favorite`);
      const updated = await api.get<Website[]>("/api/v1/websites/favorites");
      setFavorites(updated);
      toast.success("Sevimlilar yangilandi");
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-zinc-500">Yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-4 space-y-6">
      <section>
        <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-1">
          Umumiy ko&apos;rinish
        </p>
        <h2 className="text-2xl font-bold text-zinc-100 mb-4">
          {getGreeting(user?.full_name || "Foydalanuvchi")}
        </h2>
        <div className="flex gap-3">
          <Link href="/websites?action=add" className="flex-1">
            <Button variant="secondary" className="w-full h-11">
              <Link2 className="h-4 w-4" />
              Sayt qo&apos;shish
            </Button>
          </Link>
          <Link href="/notes?action=add" className="flex-1">
            <Button className="w-full h-11">
              <PenSquare className="h-4 w-4" />
              Yangi eslatma
            </Button>
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <Card className="p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <Globe className="h-5 w-5 text-blue-400" />
          </div>
          <div className="flex-1">
            <p className="text-2xl font-bold text-zinc-100">{stats?.total_websites ?? 0}</p>
            <p className="text-sm text-zinc-400">Jami saytlar</p>
          </div>
          <TrendingUp className="h-4 w-4 text-green-400" />
        </Card>

        <Card className="p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <FileText className="h-5 w-5 text-purple-400" />
          </div>
          <div className="flex-1">
            <p className="text-2xl font-bold text-zinc-100">{stats?.active_notes ?? 0}</p>
            <p className="text-sm text-zinc-400">Faol eslatmalar</p>
          </div>
          <Minus className="h-4 w-4 text-zinc-500" />
        </Card>

        <Card className="p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
            <Bot className="h-5 w-5 text-indigo-400" />
          </div>
          <div className="flex-1">
            <p className="text-2xl font-bold text-zinc-100">{stats?.ai_tools_used ?? 0}</p>
            <p className="text-sm text-zinc-400">Ishlatilgan AI vositalar</p>
          </div>
          <TrendingUp className="h-4 w-4 text-green-400" />
        </Card>
      </section>

      {recent.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-zinc-100">Yaqinda ochilganlar</h3>
            <Link href="/websites" className="text-xs text-indigo-400 hover:text-indigo-300">
              Hammasini ko&apos;rish
            </Link>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            {recent.map((site) => (
              <WebsiteCard
                key={site.id}
                website={site}
                variant="grid"
                onOpen={handleOpen}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-zinc-100">Sevimlilar</h3>
          <button className="text-zinc-500 hover:text-zinc-300">
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </div>
        {favorites.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-sm text-zinc-500">Hali sevimli saytlar yo&apos;q</p>
            <Link href="/websites">
              <Button variant="ghost" size="sm" className="mt-2">
                Sayt qo&apos;shish
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {favorites.slice(0, 5).map((site) => (
              <WebsiteCard
                key={site.id}
                website={site}
                onFavorite={handleFavorite}
                onOpen={handleOpen}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
