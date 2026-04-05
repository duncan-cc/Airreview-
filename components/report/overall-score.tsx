"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";

interface Props {
  score: number;
  listingTitle: string;
}

function scoreColor(score: number) {
  if (score >= 70) return { text: "text-emerald-600", ring: "#10b981", label: "Good", bg: "bg-emerald-50" };
  if (score >= 50) return { text: "text-amber-600", ring: "#f59e0b", label: "Fair", bg: "bg-amber-50" };
  return { text: "text-red-600", ring: "#ef4444", label: "Needs Work", bg: "bg-red-50" };
}

export function OverallScore({ score, listingTitle }: Props) {
  const [displayed, setDisplayed] = useState(0);
  const color = scoreColor(score);

  // Animate score counting up
  useEffect(() => {
    const duration = 800;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      setDisplayed(Math.round(progress * score));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [score]);

  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference * (1 - score / 100);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center gap-6">
      {/* Ring */}
      <div className="relative size-36 shrink-0">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#e5e7eb" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke={color.ring}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: "stroke-dashoffset 0.8s ease-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("text-3xl font-bold", color.text)}>{displayed}</span>
          <span className="text-xs text-gray-400 font-medium">/100</span>
        </div>
      </div>

      {/* Text */}
      <div>
        <div className={cn("inline-block text-xs font-semibold px-2 py-0.5 rounded-full mb-2", color.bg, color.text)}>
          {color.label}
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Overall Quality Score</h2>
        <p className="text-sm text-gray-500 line-clamp-2">{listingTitle}</p>
        <p className="text-xs text-gray-400 mt-2">
          Based on 8 dimensions weighted by their Airbnb ranking impact
        </p>
      </div>
    </div>
  );
}
