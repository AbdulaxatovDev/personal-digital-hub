export const AI_CATEGORY_LABELS: Record<string, string> = {
  chat_ai: "Chat AI",
  image_gen: "Tasvir yaratish",
  video_gen: "Video yaratish",
  coding_ai: "Dasturlash AI",
  productivity_ai: "Unumdorlik AI",
  music_ai: "Musiqa AI",
  research_ai: "Tadqiqot AI",
};

export const AI_FILTER_OPTIONS = [
  { value: "all", label: "Barcha modellar" },
  { value: "chat_ai", label: "Chat AI" },
  { value: "image_gen", label: "Tasvir yaratish" },
  { value: "coding_ai", label: "Dasturlash AI" },
  { value: "video_gen", label: "Video yaratish" },
  { value: "productivity_ai", label: "Unumdorlik AI" },
  { value: "music_ai", label: "Musiqa AI" },
  { value: "research_ai", label: "Tadqiqot AI" },
];

export const WEBSITE_FILTER_OPTIONS = [
  { value: "all", label: "Barcha elementlar" },
  { value: "ai", label: "AI Agentlar" },
  { value: "work", label: "Ish va unumdorlik" },
];

export const NAV_ITEMS = [
  { href: "/", label: "Markaz", icon: "layout-grid" },
  { href: "/websites", label: "Saqlanganlar", icon: "bookmark" },
  { href: "/ai", label: "AI", icon: "zap" },
  { href: "/notes", label: "Eslatmalar", icon: "file-text" },
  { href: "/more", label: "Yana", icon: "menu" },
];

export const TAG_COLORS = [
  "bg-purple-500/20 text-purple-300",
  "bg-blue-500/20 text-blue-300",
  "bg-amber-500/20 text-amber-300",
  "bg-pink-500/20 text-pink-300",
  "bg-green-500/20 text-green-300",
  "bg-red-500/20 text-red-300",
];

export function getTagColor(index: number): string {
  return TAG_COLORS[index % TAG_COLORS.length];
}
