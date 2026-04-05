import { ApifyClient } from "apify-client";
import type { RawListingData, ReviewItem, CategoryRatings } from "./types";

const ACTOR_ID = process.env.APIFY_ACTOR_ID ?? "dtrungtin/airbnb-scraper";

function getClient(): ApifyClient {
  const token = process.env.APIFY_API_TOKEN;
  if (!token) throw new Error("APIFY_API_TOKEN is not set");
  return new ApifyClient({ token });
}

// Safely extract a number, returning null if missing/NaN
function num(v: unknown): number | null {
  const n = Number(v);
  return isNaN(n) || v === null || v === undefined ? null : n;
}

function numDef(v: unknown, fallback = 0): number {
  return num(v) ?? fallback;
}

// Map Apify actor output → our RawListingData shape
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalise(raw: any, url: string): RawListingData {
  const photos: string[] = raw.photos ?? raw.images ?? [];
  const photoRoomTypes = extractRoomTypes(photos, raw);

  const reviews: ReviewItem[] = (raw.reviews ?? []).map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (r: any): ReviewItem => ({
      id: String(r.id ?? r._id ?? Math.random()),
      text: String(r.comments ?? r.text ?? r.body ?? ""),
      rating: numDef(r.rating, 5),
      createdAt: String(r.createdAt ?? r.created_at ?? ""),
      reviewer: String(r.reviewer?.firstName ?? r.reviewer_name ?? "Guest"),
    })
  );

  const categoryRatings: CategoryRatings = {
    cleanliness: num(raw.ratingCleanliness ?? raw.ratings?.cleanliness),
    accuracy: num(raw.ratingAccuracy ?? raw.ratings?.accuracy),
    communication: num(raw.ratingCommunication ?? raw.ratings?.communication),
    location: num(raw.ratingLocation ?? raw.ratings?.location),
    checkIn: num(raw.ratingCheckIn ?? raw.ratings?.checkin),
    value: num(raw.ratingValue ?? raw.ratings?.value),
  };

  return {
    id: String(raw.id ?? raw.listingId ?? ""),
    url,
    title: String(raw.name ?? raw.title ?? ""),
    propertyType: String(raw.propertyType ?? raw.property_type ?? ""),
    roomType: String(raw.roomType ?? raw.room_type ?? ""),
    bedrooms: numDef(raw.bedrooms),
    bathrooms: numDef(raw.bathrooms),
    maxGuests: numDef(raw.personCapacity ?? raw.max_guests),
    city: String(raw.city ?? raw.location?.city ?? ""),
    country: String(raw.country ?? raw.location?.country ?? ""),

    overallRating: num(raw.starRating ?? raw.rating ?? raw.overallRating),
    reviewCount: numDef(raw.reviewsCount ?? raw.review_count ?? raw.numberOfReviews),
    categoryRatings,

    description: String(raw.description ?? raw.summary ?? ""),
    spaceDescription: String(raw.space ?? raw.spaceDescription ?? ""),
    neighborhoodDescription: String(raw.neighborhood ?? raw.neighborhoodOverview ?? ""),
    gettingAroundDescription: String(raw.transit ?? raw.gettingAround ?? ""),
    houseRules: String(raw.houseRules ?? raw.house_rules ?? ""),
    checkInInstructions: String(raw.checkInInformation ?? raw.checkinInfo ?? ""),

    photoCount: photos.length,
    photoRoomTypes,

    amenities: extractAmenities(raw),

    nightlyRate: num(raw.price ?? raw.priceByNight ?? raw.nightly_price),
    cleaningFee: num(raw.cleaningFee ?? raw.cleaning_fee),
    currency: String(raw.currency ?? "USD"),

    hostName: String(raw.primaryHost?.name ?? raw.host?.name ?? raw.hostName ?? ""),
    isSuperhost: Boolean(raw.primaryHost?.isSuperhost ?? raw.host?.isSuperhost ?? raw.isSuperhost),
    responseRate: num(raw.primaryHost?.responseRate ?? raw.host?.responseRate ?? raw.responseRate),
    responseTime: String(raw.primaryHost?.responseTime ?? raw.host?.responseTime ?? raw.responseTime ?? ""),
    hostBio: String(raw.primaryHost?.about ?? raw.host?.about ?? raw.hostAbout ?? ""),
    hasProfilePhoto: Boolean(
      raw.primaryHost?.pictureUrl || raw.host?.pictureUrl || raw.hostPictureUrl
    ),
    identityVerified: Boolean(
      raw.primaryHost?.identityVerified ?? raw.host?.identityVerified ?? raw.isIdentityVerified
    ),
    hostingSince: String(raw.primaryHost?.memberSince ?? raw.host?.memberSince ?? raw.hostSince ?? ""),

    instantBook: Boolean(raw.instantBookable ?? raw.instant_bookable),
    cancellationPolicy: String(raw.cancellationPolicy ?? raw.cancellation_policy ?? ""),
    minimumNights: numDef(raw.minNights ?? raw.minimum_nights, 1),

    recentReviews: reviews.slice(0, 10),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractAmenities(raw: any): string[] {
  const groups: unknown[] = raw.listingAmenities ?? raw.amenities ?? raw.amenityGroups ?? [];
  const result: string[] = [];
  for (const item of groups) {
    if (typeof item === "string") {
      result.push(item);
    } else if (item && typeof item === "object") {
      // Apify returns { title, amenities: [{name}] } groups
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const subItems: any[] = (item as any).amenities ?? (item as any).values ?? [];
      for (const sub of subItems) {
        if (typeof sub === "string") result.push(sub);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        else if ((sub as any)?.name) result.push((sub as any).name);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        else if ((sub as any)?.title) result.push((sub as any).title);
      }
    }
  }
  return result;
}

function extractRoomTypes(photos: unknown[], raw: unknown): string[] {
  // Try to infer room types from photo captions
  const keywords = ["bedroom", "bathroom", "kitchen", "living room", "exterior", "balcony", "pool", "view"];
  const found = new Set<string>();

  for (const photo of photos) {
    if (photo && typeof photo === "object") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const caption = String((photo as any).caption ?? (photo as any).label ?? "").toLowerCase();
      for (const kw of keywords) {
        if (caption.includes(kw)) found.add(kw);
      }
    }
  }

  // Fallback: if raw has explicit room info
  if (found.size === 0 && raw && typeof raw === "object") {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const beds = (raw as any).bedrooms ?? 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const baths = (raw as any).bathrooms ?? 0;
    if (beds > 0) found.add("bedroom");
    if (baths > 0) found.add("bathroom");
  }

  return Array.from(found);
}

export async function scrapeAirbnbListing(listingUrl: string): Promise<RawListingData> {
  const client = getClient();

  const run = await client.actor(ACTOR_ID).call({
    startUrls: [{ url: listingUrl }],
    maxListings: 1,
    includeReviews: true,
    maxReviews: 10,
  });

  const { items } = await client.dataset(run.defaultDatasetId).listItems();

  if (!items || items.length === 0) {
    throw new Error("No data returned from Apify — listing may be private or the URL is invalid.");
  }

  return normalise(items[0], listingUrl);
}
