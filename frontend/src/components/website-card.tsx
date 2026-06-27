"use client";

import { Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Website } from "@/lib/api";
import { cn } from "@/lib/utils";

type WebsiteCardProps = {
  website: Website;
  onFavorite?: (id: number) => void;
  onOpen?: (id: number) => void;
  variant?: "list" | "grid";
};

export function WebsiteCard({ website, onFavorite, onOpen, variant = "list" }: WebsiteCardProps) {
  const handleClick = () => {
    onOpen?.(website.id);
    window.open(website.url, "_blank", "noopener,noreferrer");
  };

  if (variant === "grid") {
    return (
      <button
        onClick={handleClick}
        className="flex flex-col items-center gap-2 p-3 rounded-2xl hover:bg-zinc-800/50 transition-colors min-w-[72px]"
      >
        <div className="h-14 w-14 rounded-2xl bg-zinc-800 flex items-center justify-center overflow-hidden">
          {website.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={website.logo_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-lg font-bold text-indigo-400">{website.name[0]}</span>
          )}
        </div>
        <span className="text-xs text-zinc-400 truncate max-w-[72px]">{website.name}</span>
      </button>
    );
  }

  return (
    <Card
      className="p-4 cursor-pointer hover:border-zinc-700 transition-all group"
      onClick={handleClick}
    >
      <div className="flex gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-zinc-100 truncate">{website.name}</h3>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFavorite?.(website.id);
              }}
              className={cn(
                "text-lg transition-colors shrink-0",
                website.is_favorite ? "text-red-400" : "text-zinc-600 hover:text-red-400",
              )}
              aria-label={website.is_favorite ? "Sevimlidan olib tashlash" : "Sevimliga qo'shish"}
            >
              {website.is_favorite ? "♥" : "♡"}
            </button>
          </div>
          {website.description && (
            <p className="text-sm text-zinc-400 mt-1 line-clamp-2">{website.description}</p>
          )}
          <div className="flex items-center gap-2 mt-3">
            {website.category && (
              <Badge className="bg-blue-500/20 text-blue-300">{website.category.name}</Badge>
            )}
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-3 w-3",
                    i < Math.round(website.rating) ? "text-amber-400 fill-amber-400" : "text-zinc-700",
                  )}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="h-16 w-16 rounded-xl bg-zinc-800 shrink-0 overflow-hidden">
          {website.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={website.logo_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-2xl font-bold text-indigo-400/50">
              {website.name[0]}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
