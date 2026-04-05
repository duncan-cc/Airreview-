"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function UrlForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [stage, setStage] = useState<"idle" | "scraping" | "scoring" | "done">("idle");

  const isLoading = stage !== "idle" && stage !== "done";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!url.trim()) {
      setError("Please enter an Airbnb listing URL");
      return;
    }

    if (!url.includes("airbnb") || !url.includes("/rooms/")) {
      setError("That doesn't look like an Airbnb listing URL. Try: airbnb.com/rooms/12345678");
      return;
    }

    try {
      // Step 1: Scrape
      setStage("scraping");
      const scrapeRes = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!scrapeRes.ok) {
        const body = await scrapeRes.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to fetch listing data");
      }

      const { data, listingId } = await scrapeRes.json();

      // Step 2: Score
      setStage("scoring");
      const scoreRes = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });

      if (!scoreRes.ok) {
        const body = await scoreRes.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to score listing");
      }

      const { result } = await scoreRes.json();

      // Store in sessionStorage so the report page can access it
      sessionStorage.setItem(
        `airreview_${listingId}`,
        JSON.stringify({ data, scoreResult: result })
      );

      setStage("done");
      router.push(`/analyze?id=${listingId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStage("idle");
    }
  }

  const stageLabel: Record<typeof stage, string> = {
    idle: "",
    scraping: "Fetching listing data from Airbnb...",
    scoring: "Calculating quality scores...",
    done: "Redirecting...",
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl space-y-3">
      <div className="relative flex items-center">
        <Search className="absolute left-4 text-gray-400 size-5 pointer-events-none" />
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.airbnb.com/rooms/12345678"
          disabled={isLoading}
          className={cn(
            "w-full pl-12 pr-4 py-4 text-base rounded-2xl border bg-white shadow-sm",
            "focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-rose-400",
            "disabled:opacity-60 disabled:cursor-not-allowed",
            error ? "border-red-400" : "border-gray-200"
          )}
        />
      </div>

      {error && (
        <div className="flex items-start gap-2 text-red-600 text-sm">
          <AlertCircle className="size-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className={cn(
          "w-full py-4 rounded-2xl font-semibold text-white text-base",
          "bg-rose-500 hover:bg-rose-600 active:bg-rose-700",
          "transition-colors duration-150",
          "disabled:opacity-60 disabled:cursor-not-allowed",
          "flex items-center justify-center gap-2"
        )}
      >
        {isLoading ? (
          <>
            <Loader2 className="size-5 animate-spin" />
            {stageLabel[stage]}
          </>
        ) : (
          "Analyse My Listing"
        )}
      </button>
    </form>
  );
}
