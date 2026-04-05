export interface ReviewItem {
  id: string;
  text: string;
  rating: number;
  createdAt: string;
  reviewer: string;
}

export interface CategoryRatings {
  cleanliness: number | null;
  accuracy: number | null;
  communication: number | null;
  location: number | null;
  checkIn: number | null;
  value: number | null;
}

export interface RawListingData {
  // Identity
  id: string;
  url: string;
  title: string;

  // Property details
  propertyType: string;
  roomType: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  city: string;
  country: string;

  // Ratings
  overallRating: number | null;
  reviewCount: number;
  categoryRatings: CategoryRatings;

  // Content
  description: string;
  spaceDescription: string;
  neighborhoodDescription: string;
  gettingAroundDescription: string;
  houseRules: string;
  checkInInstructions: string;

  // Photos
  photoCount: number;
  photoRoomTypes: string[]; // e.g. ["bedroom", "bathroom", "kitchen", "living room", "exterior"]

  // Amenities
  amenities: string[];

  // Pricing
  nightlyRate: number | null;
  cleaningFee: number | null;
  currency: string;

  // Host
  hostName: string;
  isSuperhost: boolean;
  responseRate: number | null; // 0-100
  responseTime: string | null; // "within an hour", "within a few hours", "within a day", "a few days or more"
  hostBio: string;
  hasProfilePhoto: boolean;
  identityVerified: boolean;
  hostingSince: string | null;

  // Booking
  instantBook: boolean;
  cancellationPolicy: string; // "flexible", "moderate", "strict", "super_strict_30", "super_strict_60"
  minimumNights: number;

  // Reviews
  recentReviews: ReviewItem[];
}
