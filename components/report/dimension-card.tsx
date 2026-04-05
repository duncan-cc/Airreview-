"use client";

import { useState } from "react";
import {
  Star, FileText, Camera, Layers, User, Calendar, DollarSign, MessageSquare,
  ChevronDown, ChevronUp, CheckCircle2, AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { DimensionScore } from "@/lib/scoring/types";

const ICONS: Record<string, React.ElementType> = {
  Star, FileText, Camera, Layers, User, Calendar, DollarSign, MessageSquare,
};

function scoreColor(score: number) {
  if (score >= 70) return { bar: "bg-emerald-500", text: "text-emerald-700", badge: "bg-emerald-50 text-emerald-700" };
  if (score >= 50) return { bar: "bg-amber-400", text: "text-amber-700", badge: "bg-amber-50 text-amber-700" };
  return { bar: "bg-red-400", text: "text-red-700", badge: "bg-red-50 text-red-700" };
}

export function DimensionCard({ dim }: { dim: DimensionScore }) {
  const [open, setOpen] = useState(false);
  const Icon = ICONS[dim.icon] ?? Star;
  const color = scoreColor(dim.score);
  const hasDetails = dim.issues.length > 0 || dim.wins.length > 0;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <button
        className="w-full px-4 py-4 flex items-center gap-3 text-left"
        onClick={() => setOpen((o) => !o)}
        disabled={!hasDetails}
      >
        <div className="rounded-lg p-2 bg-gray-50 shrink-0">
          <Icon className="size-4 text-gray-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-semibold text-gray-800 truncate">{dim.label}</span>
            <span className={cn("text-sm font-bold ml-2", color.text)}>{dim.score}</span>
          </div>
          {/* Progress bar */}
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all duration-700", color.bar)}
              style={{ width: `${dim.score}%` }}
            />
          </div>
        </div>
        {hasDetails && (
          <div className="shrink-0 text-gray-400">
            {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </div>
        )}
      </button>

      {/* Expanded details */}
      {open && hasDetails && (
        <div className="border-t border-gray-50 px-4 py-3 space-y-2">
          {dim.wins.map((w, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-emerald-700">
              <CheckCircle2 className="size-3.5 mt-0.5 shrink-0 text-emerald-500" />
              <span>{w}</span>
            </div>
          ))}
          {dim.issues.map((issue, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-gray-600">
              <AlertCircle className="size-3.5 mt-0.5 shrink-0 text-amber-400" />
              <span>{issue}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
