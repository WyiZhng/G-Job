const LOCATION_SEPARATOR_RE = /[、,，;；/|]+/;

/**
 * Split location preferences into candidates accepted by site dropdowns.
 *
 * Profile data may contain "China Mainland / Hangzhou" or "Hangzhou, Shanghai",
 * while a site dropdown usually accepts one city at a time.
 */
export function buildLocationCandidates(
  expectedLocation?: string,
  currentAddress?: string
): string[] {
  const values = [expectedLocation, currentAddress]
    .flatMap(value => (value || '').split(LOCATION_SEPARATOR_RE))
    .map(value => value.replace(/\s+/g, '').trim())
    .filter(Boolean);

  return Array.from(new Set(values));
}
