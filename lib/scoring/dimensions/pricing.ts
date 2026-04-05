import type { RawListingData } from "@/lib/scraper/types";
import type { DimensionScore } from "../types";

export function scorePricing(data: RawListingData): DimensionScore {
  const issues: string[] = [];
  const wins: string[] = [];

  const nightly = data.nightlyRate;
  const cleaning = data.cleaningFee;
  const minNights = data.minimumNights || 1;

  // We can't assess market competitiveness without external data.
  // Score is based on cleaning fee ratio only.
  let score = 50; // neutral baseline

  if (nightly !== null && nightly > 0 && cleaning !== null) {
    const totalStay = nightly * minNights;
    const ratio = cleaning / totalStay;

    if (ratio < 0.15) {
      score = 100;
      wins.push("Cleaning fee is proportionate to stay length — good value perception");
    } else if (ratio < 0.30) {
      score = 75;
      wins.push("Cleaning fee is reasonable relative to nightly rate");
    } else if (ratio < 0.50) {
      score = 45;
      issues.push(
        `Cleaning fee ($${cleaning}) is ${Math.round(ratio * 100)}% of a ${minNights}-night stay — this raises total cost visibly in search`
      );
    } else {
      score = 15;
      issues.push(
        `Cleaning fee ($${cleaning}) is over half a ${minNights}-night stay total — this is a common reason guests don't book. Consider reducing it or raising the minimum stay`
      );
    }
  } else if (nightly === null) {
    issues.push("Nightly price not detected — ensure your pricing is set and visible");
    score = 30;
  }

  issues.push(
    "Tip: We can't compare your price to the local market without additional data — check AirDNA or PriceLabs for competitor pricing"
  );

  return {
    key: "pricing",
    label: "Pricing",
    score: Math.round(score),
    weight: 0.05,
    issues,
    wins,
    icon: "DollarSign",
  };
}
