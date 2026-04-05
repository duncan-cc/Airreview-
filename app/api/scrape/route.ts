import { NextRequest, NextResponse } from "next/server";
import { parseAirbnbUrl } from "@/lib/utils/url";
import { scrapeAirbnbListing } from "@/lib/scraper/apify";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let url: string;
  try {
    const body = await req.json();
    url = String(body.url ?? "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = parseAirbnbUrl(url);
  if (!parsed) {
    return NextResponse.json(
      { error: "Not a valid Airbnb listing URL. Expected format: airbnb.com/rooms/12345678" },
      { status: 400 }
    );
  }

  try {
    const data = await scrapeAirbnbListing(parsed.cleanUrl);
    return NextResponse.json({ data, listingId: parsed.listingId });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch listing data";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
