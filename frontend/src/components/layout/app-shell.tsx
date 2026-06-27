"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Header } from "./header";
import { BottomNav } from "./bottom-nav";
import { GlobalSearch } from "@/components/global-search";
import { useState } from "react";

const publicRoutes = ["/login", "/register"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);

  const isPublic = publicRoutes.includes(pathname);
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (!loading && !user && !isPublic) {
      router.push("/login");
    }
  }, [user, loading, isPublic, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-zinc-400">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  if (isPublic) {
    return <>{children}</>;
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-zinc-950 dot-pattern">
      {!isAdmin && <Header onSearchClick={() => setSearchOpen(true)} />}
      <main className={isAdmin ? "pb-8" : "pb-24 pt-0"}>{children}</main>
      {!isAdmin && <BottomNav />}
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
