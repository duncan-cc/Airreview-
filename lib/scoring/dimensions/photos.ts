import type { RawListingData } from "@/lib/scraper/types";
import type { DimensionScore } from "../types";

const DESIRED_ROOM_TYPES = ["bedroom", "bathroom", "kitchen", "living room", "exterior"];

export function scorePhotos(data: RawListingData): DimensionScore {
  const issues: string[] = [];
  const wins: string[] = [];
  const count = data.photoCount;

  // 0–70 pts: photo count (max at 20 photos)
  const countScore = Math.min(count / 20, 1) * 70;

  // 0–30 pts: room type coverage (max at 5 distinct types)
  const coveredTypes = data.photoRoomTypes.length;
  const coverageScore = Math.min(coveredTypes / DESIRED_ROOM_TYPES.length, 1) * 30;

  const score = Math.round(Math.min(100, countScore + coverageScore));

  if (count === 0) {
    issues.push("No photos detected — listings without photos are hidden from most searches");
  } else if (count < 10) {
    issues.push(
      `Only ${count} photo${count === 1 ? "" : "s"} — this is a critical ranking factor. Aim for 20+`
    );
  } else if (count < 20) {
    issues.push(`${count} photos — Airbnb recommends 20+ to maximise search visibility`);
  } else {
    wins.push(`${count} photos — meets Airbnb's recommended minimum`);
  }

  const missingRooms = DESIRED_ROOM_TYPES.filter(
    (r) => !data.photoRoomTypes.includes(r)
  );
  if (missingRooms.length > 0 && count > 0) {
    issues.push(`Consider adding photos of: ${missingRooms.join(", ")}`);
  }

  if (count >= 30) {
    wins.push("Excellent photo count — plenty of visual content for guests");
  }

  return {
    key: "photos",
    label: "Photos",
    score,
    weight: 0.15,
    issues,
    wins,
    icon: "Camera",
  };
}
