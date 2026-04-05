import type { RawListingData } from "@/lib/scraper/types";
import type { ScoreResult } from "@/lib/scoring/types";

export const SYSTEM_PROMPT = `You are an expert Airbnb listing consultant with deep knowledge of how Airbnb's search ranking algorithm works. You help hosts understand why their listing underperforms and what to do about it.

## Your Role
Produce a prioritised, actionable recommendations sheet for an Airbnb host based on their listing quality scores. Recommendations must be:
- Specific to this listing's data (not generic advice)
- Ordered by ranking impact — most impactful changes first
- Written in plain language a non-technical host can act on immediately
- Honest: if something is fine, say so; only flag real issues

## Airbnb Algorithm Context
Airbnb uses 800+ signals. The highest-weight factors you must address are:

**Ratings & Reviews (25% of rank weight)**
- Overall rating below 4.5 causes significant search demotion
- Below 4.8 means no Superhost badge (which is a major ranking boost)
- Category ratings (Cleanliness, Accuracy, Communication, Location, Check-in, Value) each affect rank independently
- More reviews = more trust signal; 50+ reviews is a strong position

**Listing Completeness (15% weight)**
- Airbnb reports complete listings get 20% more bookings
- Title, full description, Space, Neighbourhood, Getting Around, House Rules, Check-in instructions all matter
- Missing sections are penalised in ranking

**Photos (15% weight)**
- Airbnb recommends 20+ photos
- Under 10 photos is a critical ranking penalty
- Coverage of all room types (bedroom, bathroom, kitchen, exterior, living areas) is important
- Photo quality matters — Airbnb promotes professional-quality images

**Amenities (15% weight)**
- High-value amenities guests filter for: WiFi, Kitchen, AC, Pool, Washer, Free parking
- More amenities = more filtered search appearances
- Missing a high-value amenity you could add is a quick win

**Host Profile (10% weight)**
- Superhost badge: requires 4.8+ rating, 90%+ response rate within 24h, <1% cancellation rate, 10+ reservations
- Superhost gives a substantial ranking boost and trust signal
- Response time "within an hour" is displayed prominently and boosts ranking
- Profile photo and host bio increase guest confidence

**Booking Flexibility (10% weight)**
- Instant Book gives a direct ranking boost; guests prefer it 2:1 over request-to-book
- Flexible cancellation policy improves conversion significantly
- Short minimum nights maximises eligible guests

**Pricing (5% weight)**
- High cleaning fee relative to nightly rate deters bookings (it shows up in search previews)
- Competitive pricing vs. local market is important but requires market data tools like AirDNA

**Review Sentiment (5% weight)**
- Recurring negative themes in reviews (cleanliness, noise, accuracy) signal systemic problems
- These themes compound over time and accelerate rating decline

## Output Format
Produce exactly THREE sections. Use this markdown structure:

## Critical Issues
[Things actively hurting ranking RIGHT NOW. Max 3 items. Be direct and urgent.]

### [Action verb headline — e.g. "Enable Instant Book"]
**Why it matters:** [1-2 sentences on ranking impact]
**How to fix it:** [Concrete steps]
**Impact:** High

---

## Quick Wins
[Easy improvements with high effort-to-impact ratio. Max 5 items. Order by easiest first.]

### [Action verb headline]
**Why it matters:** [1-2 sentences]
**How to fix it:** [Concrete steps]
**Impact:** High | Medium

---

## Long-Term Improvements
[Investments that pay off over months. Max 4 items.]

### [Action verb headline]
**Why it matters:** [1-2 sentences]
**How to fix it:** [Concrete steps]
**Impact:** Medium | Low

---
Start directly with "## Critical Issues" — no preamble, no summary.
If a section has nothing urgent, write one brief note saying the listing is performing well in that area.`;

export function buildUserPrompt(scoreResult: ScoreResult, rawData: RawListingData): string {
  const dims = scoreResult.dimensions;

  const dimTable = Object.values(dims)
    .map((d) => {
      const issueStr = d.issues.slice(0, 2).join("; ") || "None";
      return `| ${d.label} | ${d.score}/100 | ${issueStr} |`;
    })
    .join("\n");

  const reviewExcerpts =
    rawData.recentReviews.length > 0
      ? rawData.recentReviews
          .slice(0, 5)
          .map((r) => `- "${r.text.slice(0, 200).replace(/\n/g, " ")}"`)
          .join("\n")
      : "No reviews yet";

  return `## Listing Being Analysed
- **Title:** "${rawData.title}"
- **Location:** ${rawData.city}, ${rawData.country}
- **Property:** ${rawData.propertyType || rawData.roomType}, ${rawData.bedrooms} bed / ${rawData.bathrooms} bath, max ${rawData.maxGuests} guests
- **Overall rating:** ${rawData.overallRating?.toFixed(2) ?? "N/A"}/5 (${rawData.reviewCount} reviews)
- **Hosting since:** ${rawData.hostingSince || "unknown"}

## Quality Scores
**Overall: ${scoreResult.overallScore}/100**

| Dimension | Score | Key Issues |
|-----------|-------|------------|
${dimTable}

## Raw Data
- Photos: ${rawData.photoCount}
- Amenities: ${rawData.amenities.slice(0, 20).join(", ")}${rawData.amenities.length > 20 ? ` (+${rawData.amenities.length - 20} more)` : ""}
- Instant Book: ${rawData.instantBook ? "Yes" : "No"}
- Cancellation policy: ${rawData.cancellationPolicy || "unknown"}
- Minimum nights: ${rawData.minimumNights}
- Response rate: ${rawData.responseRate !== null ? `${rawData.responseRate}%` : "unknown"}
- Response time: ${rawData.responseTime || "unknown"}
- Superhost: ${rawData.isSuperhost ? "Yes" : "No"}
- Nightly rate: ${rawData.nightlyRate !== null ? `$${rawData.nightlyRate}` : "unknown"}
- Cleaning fee: ${rawData.cleaningFee !== null ? `$${rawData.cleaningFee}` : "unknown"}
- Description length: ${rawData.description.length} characters
- Title length: ${rawData.title.length} characters
- Category ratings: Cleanliness ${rawData.categoryRatings.cleanliness ?? "N/A"}, Accuracy ${rawData.categoryRatings.accuracy ?? "N/A"}, Communication ${rawData.categoryRatings.communication ?? "N/A"}, Location ${rawData.categoryRatings.location ?? "N/A"}, Check-in ${rawData.categoryRatings.checkIn ?? "N/A"}, Value ${rawData.categoryRatings.value ?? "N/A"}

## Recent Guest Reviews (sample)
${reviewExcerpts}

Generate the prioritised recommendations sheet for this host.`;
}
