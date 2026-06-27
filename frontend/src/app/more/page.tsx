"use client";

import Link from "next/link";
import {
  Settings,
  FolderOpen,
  Shield,
  Info,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Card } from "@/components/ui/card";

const menuItems = [
  { href: "/categories", label: "Kategoriyalar", icon: FolderOpen, description: "Sayt kategoriyalarini boshqarish" },
  { href: "/settings", label: "Sozlamalar", icon: Settings, description: "Hisob va ilova sozlamalari" },
  { href: "/admin", label: "Admin panel", icon: Shield, description: "Tizim boshqaruvi", adminOnly: true },
];

export default function MorePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-lg px-4 py-4 space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-zinc-100">Yana</h2>
        <p className="text-sm text-zinc-400 mt-1">Qo&apos;shimcha bo&apos;limlar va sozlamalar</p>
      </div>

      <div className="space-y-2">
        {menuItems
          .filter((item) => !item.adminOnly || user?.role === "admin")
          .map(({ href, label, icon: Icon, description }) => (
            <Link key={href} href={href}>
              <Card className="p-4 flex items-center gap-4 hover:border-zinc-700 transition-colors cursor-pointer">
                <div className="h-10 w-10 rounded-xl bg-zinc-800 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-zinc-100">{label}</p>
                  <p className="text-xs text-zinc-500 truncate">{description}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-600 shrink-0" />
              </Card>
            </Link>
          ))}
      </div>

      <Card className="p-4">
        <div className="flex items-center gap-3 mb-2">
          <Info className="h-5 w-5 text-zinc-500" />
          <p className="font-medium text-zinc-300">Shaxsiy Raqamli Markaz</p>
        </div>
        <p className="text-xs text-zinc-500">Versiya 1.0.0</p>
        <p className="text-xs text-zinc-600 mt-1">
          Saytlar, AI vositalar va eslatmalarni boshqarish markazi
        </p>
      </Card>
    </div>
  );
}
