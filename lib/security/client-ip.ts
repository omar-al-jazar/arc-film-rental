/**
 * Client IP from request headers. Behind Cloudflare, `cf-connecting-ip` is set by
 * Cloudflare and can't be faked; the first `x-forwarded-for` entry is whatever the
 * visitor sent, so it is only a fallback for local runs. Empty when unknown.
 */
export function ipFromHeaders(h: Headers): string {
  const cf = h.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  const first = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (first) return first;
  return h.get("x-real-ip")?.trim() ?? "";
}
