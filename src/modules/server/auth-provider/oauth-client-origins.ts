"server-only";

import { prisma } from "../../../../prisma/db";

interface OriginsCache {
  origins: string[];
  timestamp: number;
}

let cache: OriginsCache | null = null;
const TTL_MS = 60_000; // 60 seconds

function extractOrigin(uri: string): string | null {
  try {
    return new URL(uri).origin;
  } catch {
    return null;
  }
}

async function fetchAndApply(): Promise<string[]> {
  const clients = await prisma.oauthClient.findMany({
    select: { redirectUris: true },
  });

  const origins = [
    ...new Set(
      clients.flatMap((c) =>
        c.redirectUris
          .map(extractOrigin)
          .filter((o): o is string => o !== null),
      ),
    ),
  ];

  cache = { origins, timestamp: Date.now() };

  return origins;
}

/**
 * Returns cached OAuth client redirect URI origins, refreshing if stale.
 * Used as the trustedOrigins async function — called per-request by Better Auth.
 */
export async function getOAuthClientOrigins(): Promise<string[]> {
  if (cache && Date.now() - cache.timestamp < TTL_MS) {
    return cache.origins;
  }
  return fetchAndApply();
}

/**
 * Invalidates the cache and immediately re-fetches from the database.
 * Call this after creating, updating, or deleting an OAuth client.
 */
export async function refreshOAuthClientOrigins(): Promise<void> {
  cache = null;
  await fetchAndApply();
}
