"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut, Shield } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data: Record<string, string> = {};
      if (fullName !== user?.full_name) data.full_name = fullName;
      if (password) data.password = password;
      if (Object.keys(data).length === 0) {
        toast.info("O'zgarishlar yo'q");
        return;
      }
      toast.success("Profil yangilandi");
      setPassword("");
    } catch {
      toast.error("Profilni yangilashda xatolik");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-4 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-100">Sozlamalar</h2>
        <p className="text-sm text-zinc-400 mt-1">Hisob va ilova sozlamalari</p>
      </div>

      <Card className="p-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-14 w-14 rounded-full bg-indigo-600/30 flex items-center justify-center text-indigo-300 font-bold text-lg">
            {user?.full_name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-zinc-100">{user?.full_name}</p>
            <p className="text-sm text-zinc-400">{user?.email}</p>
            {user?.role === "admin" && (
              <span className="inline-flex items-center gap-1 text-xs text-amber-400 mt-1">
                <Shield className="h-3 w-3" /> Administrator
              </span>
            )}
          </div>
        </div>
      </Card>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="text-sm text-zinc-400 mb-1 block">To&apos;liq ism</label>
          <Input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ismingiz"
          />
        </div>
        <div>
          <label className="text-sm text-zinc-400 mb-1 block">Yangi parol</label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Bo'sh qoldiring agar o'zgartirmoqchi bo'lmasangiz"
          />
        </div>
        <Button type="submit" disabled={saving} className="w-full">
          {saving ? "Saqlanmoqda..." : "O'zgarishlarni saqlash"}
        </Button>
      </form>

      {user?.role === "admin" && (
        <Link href="/admin">
          <Button variant="secondary" className="w-full">
            <Shield className="h-4 w-4" />
            Admin panel
          </Button>
        </Link>
      )}

      <Button variant="destructive" className="w-full" onClick={logout}>
        <LogOut className="h-4 w-4" />
        Chiqish
      </Button>
    </div>
  );
}
