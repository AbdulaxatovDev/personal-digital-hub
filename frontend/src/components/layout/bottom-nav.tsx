"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Bookmark,
  Zap,
  FileText,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Markaz", icon: LayoutGrid },
  { href: "/websites", label: "Saqlanganlar", icon: Bookmark },
  { href: "/ai", label: "AI", icon: Zap },
  { href: "/notes", label: "Eslatmalar", icon: FileText },
  { href: "/more", label: "Yana", icon: Menu },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-800/80 bg-zinc-950/95 backdrop-blur-xl safe-area-bottom">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition-all min-w-[56px]",
                isActive ? "text-indigo-400" : "text-zinc-500 hover:text-zinc-300",
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full transition-all",
                  isActive && "bg-indigo-600/20",
                )}
              >
                <Icon className={cn("h-5 w-5", isActive && "text-indigo-400")} />
              </div>
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
