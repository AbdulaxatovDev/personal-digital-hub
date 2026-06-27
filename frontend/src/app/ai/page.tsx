"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, AITool } from "@/lib/api";
import { AIToolCard } from "@/components/ai-tool-card";
import { AI_FILTER_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function AIPage() {
  const [tools, setTools] = useState<AITool[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("category", filter);

    api
      .get<AITool[]>(`/api/v1/ai-tools?${params}`)
      .then(setTools)
      .catch(() => toast.error("AI vositalarni yuklashda xatolik"))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="mx-auto max-w-lg px-4 py-4 space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-zinc-100">AI katalogi</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Ish jarayoningiz uchun eng yaxshi AI modellarini o&apos;rganing va integratsiya qiling.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {AI_FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
              filter === opt.value
                ? "bg-indigo-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-200",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-center text-zinc-500 py-8">Yuklanmoqda...</p>
      ) : tools.length === 0 ? (
        <p className="text-center text-zinc-500 py-8">AI vositalar topilmadi</p>
      ) : (
        <div className="space-y-4">
          {tools.map((tool) => (
            <AIToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
