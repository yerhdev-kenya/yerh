/**
 * Normalizes an external URL to ensure it includes the http/https protocol.
 */
export function normalizeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * Resolves the effective website URL for a marketplace listing.
 * Checks the listing's specific redirect URL first, then falls back to the parent venture's website.
 */
export function getEffectiveWebsiteUrl(
  listing?: {
    external_redirect_url?: string | null;
    ventures?: { website_url?: string | null } | null;
  } | null,
): string | null {
  if (!listing) return null;
  const direct = normalizeExternalUrl(listing.external_redirect_url);
  if (direct) return direct;
  return normalizeExternalUrl(listing.ventures?.website_url);
}
