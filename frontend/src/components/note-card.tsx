"use client";

import { Pin, MoreHorizontal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Note } from "@/lib/api";
import { formatDate, cn } from "@/lib/utils";
import { getTagColor } from "@/lib/constants";

type NoteCardProps = {
  note: Note;
  onEdit?: (note: Note) => void;
  onPin?: (id: number) => void;
  onDelete?: (id: number) => void;
};

export function NoteCard({ note, onEdit, onPin, onDelete }: NoteCardProps) {
  const tags = note.tags?.split(",").map((t) => t.trim()).filter(Boolean) || [];

  return (
    <Card
      className="p-4 cursor-pointer hover:border-zinc-700 transition-all"
      onClick={() => onEdit?.(note)}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-zinc-100 line-clamp-1">{note.title}</h3>
        <div className="flex items-center gap-1 shrink-0">
          {note.is_pinned && <Pin className="h-3.5 w-3.5 text-indigo-400 fill-indigo-400" />}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPin?.(note.id);
            }}
            className="p-1 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
            aria-label="Qadash"
          >
            <Pin className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(note.id);
            }}
            className="p-1 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-800"
            aria-label="O'chirish"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {note.content && (
        <div className="text-sm text-zinc-400 line-clamp-3 mb-3 whitespace-pre-wrap">
          {note.content}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag, i) => (
            <Badge key={tag} className={cn(getTagColor(i))}>
              {tag}
            </Badge>
          ))}
        </div>
        <span className="text-xs text-zinc-500 shrink-0">{formatDate(note.updated_at)}</span>
      </div>
    </Card>
  );
}
