const RECENT_KEY = "hedwig:recent:v1";
const MAX_RECENT = 8;

export function readRecentlyViewed(): string[] {
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(RECENT_KEY) ?? "[]",
    );
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function trackRecentlyViewed(slug: string) {
  try {
    const current = readRecentlyViewed().filter((item) => item !== slug);
    const next = [slug, ...current].slice(0, MAX_RECENT);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable in private browsing.
  }
}
