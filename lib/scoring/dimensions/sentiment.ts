import type { RawListingData } from "@/lib/scraper/types";
import type { DimensionScore } from "../types";

const POSITIVE_KEYWORDS = [
  "clean", "spotless", "great location", "perfect", "amazing", "fantastic",
  "worth it", "value", "comfortable", "superhost", "easy check", "easy checkin",
  "beautiful", "wonderful", "recommend", "loved", "excellent", "immaculate",
  "responsive", "helpful", "accurate",
];

const NEGATIVE_KEYWORDS = [
  "dirty", "noisy", "misleading", "inaccurate", "slow response", "not as described",
  "expensive", "overpriced", "small", "dated", "broken", "mould", "mold",
  "smelly", "bug", "pest", "cockroach", "disappointing", "frustrating",
  "rude", "unresponsive", "cancelled",
];

// Return flagged negative themes from reviews
function findNegativeThemes(reviews: string[]): string[] {
  const themeMap: Record<string, string> = {
    "dirty|mould|mold|smelly|cockroach|pest|bug": "cleanliness complaints",
    "misleading|inaccurate|not as described": "accuracy complaints",
    "noisy|noise": "noise complaints",
    "slow response|unresponsive|rude": "communication complaints",
    "overpriced|expensive": "value complaints",
  };

  const flagged: string[] = [];
  const allText = reviews.join(" ").toLowerCase();

  for (const [pattern, theme] of Object.entries(themeMap)) {
    const re = new RegExp(pattern, "i");
    const count = reviews.filter((r) => re.test(r.toLowerCase())).length;
    if (count >= 2) flagged.push(`Multiple guests mention ${theme} (${count} reviews)`);
    else if (re.test(allText)) flagged.push(`A guest mentions ${theme}`);
  }

  return flagged;
}

export function scoreSentiment(data: RawListingData): DimensionScore {
  const issues: string[] = [];
  const wins: string[] = [];

  const texts = data.recentReviews.map((r) => r.text.toLowerCase());

  if (texts.length === 0) {
    return {
      key: "sentiment",
      label: "Review Sentiment",
      score: 50,
      weight: 0.05,
      issues: ["No reviews yet to analyse sentiment"],
      wins: [],
      icon: "MessageSquare",
    };
  }

  let positiveHits = 0;
  let negativeHits = 0;

  for (const text of texts) {
    for (const kw of POSITIVE_KEYWORDS) {
      if (text.includes(kw)) positiveHits++;
    }
    for (const kw of NEGATIVE_KEYWORDS) {
      if (text.includes(kw)) negativeHits++;
    }
  }

  const sentimentRatio = positiveHits / (positiveHits + negativeHits + 1);
  const score = Math.round(sentimentRatio * 100);

  if (sentimentRatio >= 0.85) {
    wins.push("Reviews are overwhelmingly positive in tone");
  } else if (sentimentRatio >= 0.65) {
    wins.push("Reviews are mostly positive");
  } else {
    issues.push("Review tone is mixed — review the negative themes below and address them");
  }

  const themes = findNegativeThemes(data.recentReviews.map((r) => r.text));
  issues.push(...themes);

  return {
    key: "sentiment",
    label: "Review Sentiment",
    score,
    weight: 0.05,
    issues,
    wins,
    icon: "MessageSquare",
  };
}
