// Airbnb URL patterns:
// https://www.airbnb.com/rooms/12345678
// https://www.airbnb.co.uk/rooms/12345678?adults=2&...
// https://airbnb.com/rooms/12345678

const AIRBNB_URL_RE = /airbnb\.[a-z.]+\/rooms\/(\d+)/i;

export function parseAirbnbUrl(input: string): { listingId: string; cleanUrl: string } | null {
  try {
    const match = input.match(AIRBNB_URL_RE);
    if (!match) return null;
    const listingId = match[1];
    return {
      listingId,
      cleanUrl: `https://www.airbnb.com/rooms/${listingId}`,
    };
  } catch {
    return null;
  }
}
