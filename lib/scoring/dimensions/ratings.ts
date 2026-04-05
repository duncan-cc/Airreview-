import type { RawListingData } from "@/lib/scraper/types";
import type { DimensionScore } from "../types";

export function scoreRatings(data: RawListingData): DimensionScore {
  const issues: string[] = [];
  const wins: string[] = [];

  const rating = data.overallRating ?? 0;
  const count = data.reviewCount;
  const cats = data.categoryRatings;

  // 0–50 pts from overall rating (5.0 = 50)
  const ratingScore = (rating / 5) * 50;

  // 0–20 pts from review count (max at 50 reviews)
  const countScore = Math.min(count / 50, 1) * 20;

  // 0–30 pts from category average
  const catValues = [
    cats.cleanliness,
    cats.accuracy,
    cats.communication,
    cats.location,
    cats.checkIn,
    cats.value,
  ].filter((v): v is number => v !== null);
  const catAvg = catValues.length > 0 ? catValues.reduce((a, b) => a + b, 0) / catValues.length : rating;
  const catScore = (catAvg / 5) * 30;

  const score = Math.round(Math.min(100, ratingScore + countScore + catScore));

  // Issues
  if (rating === 0 && count === 0) {
    issues.push("No reviews yet — new listings miss social proof");
  } else {
    if (rating < 4.5) {
      issues.push(`Rating ${rating.toFixed(1)} is below the 4.5 visibility threshold — guests see you less`);
    } else if (rating < 4.8) {
      issues.push(`Rating ${rating.toFixed(1)} is below the 4.8 Superhost threshold`);
    } else {
      wins.push(`Strong overall rating: ${rating.toFixed(2)}/5`);
    }

    if (count < 5) {
      issues.push(`Only ${count} review${count === 1 ? "" : "s"} — listings need 10+ for strong ranking`);
    } else if (count < 10) {
      issues.push(`${count} reviews — aim for 10+ to boost credibility`);
    } else if (count >= 50) {
      wins.push(`${count} reviews — excellent social proof`);
    }

    const lowCats = (
      Object.entries(cats) as [string, number | null][]
    ).filter(([, v]) => v !== null && v < 4.5);
    for (const [key, val] of lowCats) {
      issues.push(
        `${capitalise(key)} rating is ${val?.toFixed(1)} — this category is dragging down your score`
      );
    }
  }

  return {
    key: "ratings",
    label: "Ratings & Reviews",
    score,
    weight: 0.25,
    issues,
    wins,
    icon: "Star",
  };
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
