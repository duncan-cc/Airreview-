"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { OverallScore } from "@/components/report/overall-score";
import { DimensionCard } from "@/components/report/dimension-card";
import { Recommendations } from "@/components/report/recommendations";
import type { RawListingData } from "@/lib/scraper/types";
import type { ScoreResult, DimensionKey } from "@/lib/scoring/types";

const DIMENSION_ORDER: DimensionKey[] = [
  "ratings",
  "completeness",
  "photos",
  "amenities",
  "host",
  "flexibility",
  "pricing",
  "sentiment",
];

interface StoredData {
  data: RawListingData;
  scoreResult: ScoreResult;
}

function AnalyseContent() {
  const params = useSearchParams();
  const router = useRouter();
  const listingId = params.get("id");

  const [stored, setStored] = useState<StoredData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!listingId) {
      setError("No listing ID provided");
      return;
    }
    const raw = sessionStorage.getItem(`airreview_${listingId}`);
    if (!raw) {
      setError("Analysis data not found — please go back and re-analyse your listing");
      return;
    }
    try {
      setStored(JSON.parse(raw));
    } catch {
      setError("Failed to load analysis data");
    }
  }, [listingId]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={() => router.push("/")}
          className="text-sm text-rose-500 hover:underline flex items-center gap-1"
        >
          <ArrowLeft className="size-4" /> Back to home
        </button>
      </div>
    );
  }

  if (!stored) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-sm text-gray-400 animate-pulse">Loading report...</div>
      </div>
    );
  }

  const { data, scoreResult } = stored;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Back + listing link */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push("/")}
            className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1"
          >
            <ArrowLeft className="size-4" /> New analysis
          </button>
          <a
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-rose-500 hover:underline flex items-center gap-1"
          >
            View on Airbnb <ExternalLink className="size-3.5" />
          </a>
        </div>

        {/* Overall score */}
        <OverallScore score={scoreResult.overallScore} listingTitle={data.title} />

        {/* Dimension grid */}
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Score Breakdown
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DIMENSION_ORDER.map((key) => {
              const dim = scoreResult.dimensions[key];
              return dim ? <DimensionCard key={key} dim={dim} /> : null;
            })}
          </div>
        </div>

        {/* AI Recommendations */}
        <Recommendations rawData={data} scoreResult={scoreResult} />

        <p className="text-xs text-gray-400 text-center pb-4">
          Scores are based on publicly visible listing data and Airbnb&apos;s known ranking signals.
          We cannot access host dashboard metrics (acceptance rate, exact response rate, booking history).
        </p>
      </div>
    </div>
  );
}

export default function AnalysePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-sm text-gray-400 animate-pulse">Loading report...</div>
      </div>
    }>
      <AnalyseContent />
    </Suspense>
  );
}
