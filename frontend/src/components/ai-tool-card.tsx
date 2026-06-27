"use client";

import { Star, Bookmark, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AITool } from "@/lib/api";
import { AI_CATEGORY_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { getTagColor } from "@/lib/constants";

type AIToolCardProps = {
  tool: AITool;
};

export function AIToolCard({ tool }: AIToolCardProps) {
  const tags = tool.tags?.split(",").map((t) => t.trim()) || [];
  const categoryLabel = AI_CATEGORY_LABELS[tool.category] || tool.category;

  const gradientMap: Record<string, string> = {
    chat_ai: "from-blue-600 to-indigo-600",
    image_gen: "from-purple-600 to-pink-600",
    coding_ai: "from-emerald-600 to-teal-600",
    video_gen: "from-orange-600 to-red-600",
    productivity_ai: "from-cyan-600 to-blue-600",
    music_ai: "from-pink-600 to-rose-600",
    research_ai: "from-amber-600 to-orange-600",
  };

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="h-10 w-10 rounded-xl bg-zinc-800 flex items-center justify-center overflow-hidden">
          {tool.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={tool.logo_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-sm font-bold text-indigo-400">{tool.name[0]}</span>
          )}
        </div>
        <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded-lg">
          <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
          <span className="text-xs font-medium text-amber-400">{tool.rating.toFixed(1)}</span>
        </div>
      </div>

      <h3 className="font-semibold text-zinc-100 mb-1">{tool.name}</h3>
      <p className="text-sm text-zinc-400 line-clamp-2 mb-3">{tool.description}</p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        <Badge className="bg-indigo-500/20 text-indigo-300">{categoryLabel}</Badge>
        {tags.map((tag, i) => (
          <Badge key={tag} className={cn(getTagColor(i + 1))}>
            {tag}
          </Badge>
        ))}
      </div>

      <div className="flex gap-2">
        <Button
          className={cn("flex-1 bg-gradient-to-r text-white", gradientMap[tool.category] || "from-indigo-600 to-purple-600")}
          onClick={() => window.open(tool.website_url, "_blank", "noopener,noreferrer")}
        >
          <ExternalLink className="h-4 w-4" />
          Hozir sinab ko&apos;ring
        </Button>
        <Button variant="secondary" size="icon" aria-label="Saqlash">
          <Bookmark className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
