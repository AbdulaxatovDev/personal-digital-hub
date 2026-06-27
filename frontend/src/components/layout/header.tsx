"use client";

import Link from "next/link";
import { Search, User } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { getInitials } from "@/lib/utils";

type HeaderProps = {
  onSearchClick?: () => void;
  title?: string;
};

export function Header({ onSearchClick, title = "Shaxsiy Markaz" }: HeaderProps) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/50">
      <button
        onClick={onSearchClick}
        className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
        aria-label="Qidirish"
      >
        <Search className="h-5 w-5" />
      </button>

      <h1 className="text-base font-semibold text-zinc-100">{title}</h1>

      <Link
        href="/settings"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-bold overflow-hidden"
      >
        {user?.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
        ) : user ? (
          getInitials(user.full_name)
        ) : (
          <User className="h-4 w-4" />
        )}
      </Link>
    </header>
  );
}
