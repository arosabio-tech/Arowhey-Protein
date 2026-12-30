/**
 * Safely normalizes an origin or URL string to its canonical scheme + host (+ port).
 * Rejects wildcards, non-HTTP(S) schemes, and embedded credentials.
 */
export function normalizeOrigin(rawOrigin: string): string | null {
  const trimmed = rawOrigin.trim();
  if (!trimmed || trimmed === "*" || trimmed.includes("*")) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
      parsed.username ||
      parsed.password
    ) {
      return null;
    }

    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Parses comma-separated CORS origins and optional additional URLs into a
 * deduplicated list of canonical origin strings.
 */
export function parseAllowedOrigins(
  corsOriginEnv: string,
  ...extraOrigins: Array<string | undefined>
): string[] {
  const origins = new Set<string>();

  for (const item of corsOriginEnv.split(",")) {
    const normalized = normalizeOrigin(item);
    if (normalized) {
      origins.add(normalized);
    }
  }

  for (const extra of extraOrigins) {
    if (!extra) {
      continue;
    }
    const normalized = normalizeOrigin(extra);
    if (normalized) {
      origins.add(normalized);
    }
  }

  return Array.from(origins);
}
