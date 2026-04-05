import { NextRequest, NextResponse } from "next/server";
import { scoreListing } from "@/lib/scoring/engine";
import type { RawListingData } from "@/lib/scraper/types";

export async function POST(req: NextRequest) {
  let data: RawListingData;
  try {
    const body = await req.json();
    data = body.data as RawListingData;
    if (!data || typeof data !== "object") throw new Error("missing data");
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const result = scoreListing(data);
  return NextResponse.json({ result });
}
