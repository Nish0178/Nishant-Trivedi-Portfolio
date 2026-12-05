/**
 * Shared Backend URL Resolution
 * - Browser: uses NEXT_PUBLIC_API_URL if explicitly set; otherwise uses relative "/api/..."
 *   so Vercel/Next.js rewrites proxy seamlessly to BACKEND_INTERNAL_URL without CORS or localhost leaks.
 * - Server / SSR: uses BACKEND_INTERNAL_URL or NEXT_PUBLIC_API_URL, defaulting to local Spring Boot only in dev.
 */

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    return (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
  }
  return (
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8080"
  ).replace(/\/$/, "");
}

export function getApiUrl(endpoint: string): string {
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalizedEndpoint}` : normalizedEndpoint;
}
