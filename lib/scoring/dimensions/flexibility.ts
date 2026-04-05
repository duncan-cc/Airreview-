import type { RawListingData } from "@/lib/scraper/types";
import type { DimensionScore } from "../types";

export function scoreFlexibility(data: RawListingData): DimensionScore {
  const issues: string[] = [];
  const wins: string[] = [];
  let score = 0;

  // Instant Book (+35) — direct ranking factor
  if (data.instantBook) {
    score += 35;
    wins.push("Instant Book enabled — direct ranking boost; guests prefer it 2:1 over request-to-book");
  } else {
    issues.push(
      "Instant Book is off — enabling it gives a direct ranking boost and can increase bookings by 30%+"
    );
  }

  // Cancellation policy (+30 / +20 / +10 / +0)
  const policy = (data.cancellationPolicy ?? "").toLowerCase();
  if (policy.includes("flexible")) {
    score += 30;
    wins.push("Flexible cancellation — guests favour this and it improves conversion");
  } else if (policy.includes("moderate")) {
    score += 20;
    wins.push("Moderate cancellation policy — good balance for guests and hosts");
  } else if (policy.includes("strict") && !policy.includes("super")) {
    score += 10;
    issues.push("Strict cancellation policy — this deters bookings; consider Moderate if possible");
  } else if (policy.includes("super_strict") || policy.includes("non_refundable")) {
    issues.push(
      "Super Strict cancellation policy — significantly reduces bookings; only appropriate for luxury properties"
    );
  }

  // Minimum nights (+35 / +25 / +15 / +10 / +0)
  const min = data.minimumNights;
  if (min <= 1) {
    score += 35;
    wins.push("1-night minimum — maximum flexibility for last-minute and short-stay guests");
  } else if (min <= 2) {
    score += 25;
  } else if (min <= 3) {
    score += 15;
    if (min === 3) issues.push("3-night minimum reduces weekend getaway bookings — consider 2 nights");
  } else if (min <= 5) {
    score += 10;
    issues.push(`${min}-night minimum significantly reduces eligible guests — lower it for more bookings`);
  } else {
    issues.push(
      `${min}-night minimum is very high — you are missing a large share of potential bookings`
    );
  }

  return {
    key: "flexibility",
    label: "Booking Flexibility",
    score: Math.round(Math.min(100, score)),
    weight: 0.10,
    issues,
    wins,
    icon: "Calendar",
  };
}
