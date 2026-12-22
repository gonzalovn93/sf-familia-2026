import type { Landmark } from '../data/itinerary';

/** Google Maps universal link (opens the app on phones) using real coordinates. */
export function mapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function landmarkMapsUrl(l: Landmark): string | null {
  return l.lat != null && l.lng != null ? mapsUrl(l.lat, l.lng) : null;
}
