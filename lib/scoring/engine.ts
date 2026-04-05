import type { RawListingData } from "@/lib/scraper/types";
import type { ScoreResult } from "./types";
import { scoreRatings } from "./dimensions/ratings";
import { scoreCompleteness } from "./dimensions/completeness";
import { scorePhotos } from "./dimensions/photos";
import { scoreAmenities } from "./dimensions/amenities";
import { scoreHost } from "./dimensions/host";
import { scoreFlexibility } from "./dimensions/flexibility";
import { scorePricing } from "./dimensions/pricing";
import { scoreSentiment } from "./dimensions/sentiment";

export function scoreListing(data: RawListingData): ScoreResult {
  const dimensions = [
    scoreRatings(data),
    scoreCompleteness(data),
    scorePhotos(data),
    scoreAmenities(data),
    scoreHost(data),
    scoreFlexibility(data),
    scorePricing(data),
    scoreSentiment(data),
  ];

  const overallScore = Math.round(
    dimensions.reduce((sum, d) => sum + d.score * d.weight, 0)
  );

  return {
    overallScore,
    dimensions: Object.fromEntries(dimensions.map((d) => [d.key, d])) as ScoreResult["dimensions"],
  };
}
