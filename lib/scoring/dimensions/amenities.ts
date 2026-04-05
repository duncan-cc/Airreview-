import type { RawListingData } from "@/lib/scraper/types";
import type { DimensionScore } from "../types";

const HIGH_VALUE: Record<string, number> = {
  "Wifi": 15,
  "Kitchen": 12,
  "Air conditioning": 10,
  "Pool": 10,
  "Washer": 8,
  "Free parking on premises": 8,
  "Free street parking": 6,
  "Dryer": 5,
  "Hot tub": 5,
  "TV": 4,
  "Dedicated workspace": 4,
  "Coffee maker": 3,
};

function matchesAmenity(amenityList: string[], key: string): boolean {
  return amenityList.some((a) => a.toLowerCase().includes(key.toLowerCase()));
}

export function scoreAmenities(data: RawListingData): DimensionScore {
  const issues: string[] = [];
  const wins: string[] = [];
  const amenities = data.amenities;

  let highValueScore = 0;
  const missingHighValue: string[] = [];

  for (const [key, weight] of Object.entries(HIGH_VALUE)) {
    if (matchesAmenity(amenities, key)) {
      highValueScore += weight;
      if (weight >= 10) wins.push(`${key} listed — this is a high-value search filter`);
    } else {
      if (weight >= 8) missingHighValue.push(key);
    }
  }

  // Bonus for general amenity count (capped at 20 pts)
  const standardBonus = Math.min((amenities.length * 0.5), 20);

  const score = Math.round(Math.min(100, highValueScore + standardBonus));

  if (missingHighValue.length > 0) {
    issues.push(
      `Missing high-value amenities that guests filter for: ${missingHighValue.join(", ")}`
    );
  }

  if (amenities.length < 10) {
    issues.push(`Only ${amenities.length} amenities listed — more amenities improve search filter visibility`);
  } else if (amenities.length >= 20) {
    wins.push(`${amenities.length} amenities listed — comprehensive offering`);
  }

  return {
    key: "amenities",
    label: "Amenities",
    score,
    weight: 0.15,
    issues,
    wins,
    icon: "Layers",
  };
}
