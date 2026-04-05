"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import type { RawListingData } from "@/lib/scraper/types";
import type { ScoreResult } from "@/lib/scoring/types";

interface Props {
  rawData: RawListingData;
  scoreResult: ScoreResult;
}

// Very lightweight markdown renderer for the specific format Claude outputs
function renderMarkdown(text: string): React.ReactNode {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let key = 0;

  for (const line of lines) {
    if (line.startsWith("## ")) {
      elements.push(
        <h2 key={key++} className="text-lg font-bold text-gray-900 mt-6 mb-3 first:mt-0">
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3 key={key++} className="text-base font-semibold text-gray-800 mt-4 mb-1">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("**Why it matters:**")) {
      const content = line.replace("**Why it matters:**", "").trim();
      elements.push(
        <p key={key++} className="text-sm text-gray-700 mb-1">
          <span className="font-semibold text-gray-900">Why it matters: </span>
          {content}
        </p>
      );
    } else if (line.startsWith("**How to fix it:**")) {
      const content = line.replace("**How to fix it:**", "").trim();
      elements.push(
        <p key={key++} className="text-sm text-gray-700 mb-1">
          <span className="font-semibold text-gray-900">How to fix it: </span>
          {content}
        </p>
      );
    } else if (line.startsWith("**Impact:**")) {
      const impact = line.replace("**Impact:**", "").trim();
      const impactColor =
        impact === "High"
          ? "bg-red-50 text-red-700"
          : impact === "Medium"
          ? "bg-amber-50 text-amber-700"
          : "bg-gray-100 text-gray-600";
      elements.push(
        <div key={key++} className="mb-3">
          <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${impactColor}`}>
            Impact: {impact}
          </span>
        </div>
      );
    } else if (line.trim() === "---") {
      elements.push(<hr key={key++} className="border-gray-100 my-3" />);
    } else if (line.trim()) {
      elements.push(
        <p key={key++} className="text-sm text-gray-600 mb-2">
          {line}
        </p>
      );
    }
  }

  return <>{elements}</>;
}

export function Recommendations({ rawData, scoreResult }: Props) {
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;

    async function stream() {
      try {
        const res = await fetch("/api/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scoreResult, rawData }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? "Failed to generate recommendations");
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No response stream");

        const decoder = new TextDecoder();
        while (true) {
          const { done: streamDone, value } = await reader.read();
          if (streamDone) break;
          setText((prev) => prev + decoder.decode(value, { stream: true }));
        }
        setDone(true);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to generate recommendations");
      }
    }

    stream();
    return () => controller.abort();
  }, [rawData, scoreResult]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="size-5 text-rose-400" />
        <h2 className="text-lg font-bold text-gray-900">AI Recommendations</h2>
        {!done && !error && (
          <Loader2 className="size-4 text-gray-400 animate-spin ml-auto" />
        )}
      </div>

      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : text ? (
        <div className="prose-sm max-w-none">{renderMarkdown(text)}</div>
      ) : (
        <div className="space-y-3 animate-pulse">
          {[100, 90, 75, 90, 60].map((w, i) => (
            <div key={i} className={`h-3 bg-gray-100 rounded-full`} style={{ width: `${w}%` }} />
          ))}
        </div>
      )}
    </div>
  );
}
