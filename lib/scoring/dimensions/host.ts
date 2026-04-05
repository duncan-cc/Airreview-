import type { RawListingData } from "@/lib/scraper/types";
import type { DimensionScore } from "../types";

export function scoreHost(data: RawListingData): DimensionScore {
  const issues: string[] = [];
  const wins: string[] = [];
  let score = 0;

  // Superhost badge — biggest trust signal (+40)
  if (data.isSuperhost) {
    score += 40;
    wins.push("Superhost badge — major trust signal and ranking boost");
  } else {
    issues.push(
      "Not a Superhost — achieving Superhost status requires 4.8+ rating, 90%+ response rate, and <1% cancellation rate"
    );
  }

  // Response rate (+15 / +10 / +5)
  const rr = data.responseRate;
  if (rr !== null) {
    if (rr >= 100) {
      score += 15;
      wins.push("100% response rate — ideal for algorithm ranking");
    } else if (rr >= 90) {
      score += 10;
      wins.push(`${rr}% response rate — meets Superhost threshold`);
    } else if (rr >= 80) {
      score += 5;
      issues.push(`${rr}% response rate — aim for 90%+ to qualify for Superhost`);
    } else {
      issues.push(`${rr}% response rate is low — this directly impacts search ranking`);
    }
  }

  // Response time (+20 / +15 / +10 / +0)
  const rt = (data.responseTime ?? "").toLowerCase();
  if (rt.includes("hour") && rt.includes("within an")) {
    score += 20;
    wins.push("Responds within an hour — Airbnb prominently features fast responders");
  } else if (rt.includes("few hours") || rt.includes("a few hours")) {
    score += 15;
  } else if (rt.includes("day") && !rt.includes("few day")) {
    score += 10;
    issues.push("Response time is 'within a day' — faster response boosts ranking significantly");
  } else if (rt) {
    issues.push(`Response time of '${data.responseTime}' is slow — aim to respond within an hour`);
  }

  // Profile photo (+10)
  if (data.hasProfilePhoto) {
    score += 10;
    wins.push("Profile photo present — increases guest trust");
  } else {
    issues.push("No profile photo — hosts with a photo get significantly more bookings");
  }

  // Bio length (+10 / +5)
  if (data.hostBio.length >= 100) {
    score += 10;
    wins.push("Detailed host bio builds trust with prospective guests");
  } else if (data.hostBio.length >= 50) {
    score += 5;
    issues.push("Host bio is brief — a longer bio (100+ chars) increases booking confidence");
  } else {
    issues.push("Host bio is missing or very short — add a personal introduction to build trust");
  }

  // Identity verification (+5)
  if (data.identityVerified) {
    score += 5;
    wins.push("Identity verified — Airbnb displays this as a trust badge");
  } else {
    issues.push("Identity not verified — verify your ID in the Airbnb dashboard for a trust badge");
  }

  return {
    key: "host",
    label: "Host Profile",
    score: Math.round(Math.min(100, score)),
    weight: 0.10,
    issues,
    wins,
    icon: "User",
  };
}
