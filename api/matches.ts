import type { VercelRequest, VercelResponse } from "@vercel/node"

import { fetchFixtures } from "./_data/apiFootball"
import type { NormalizedMatch } from "./_data/fixtures"

// Simple in-memory cache to avoid hammering API-Football (rate limited).
// Persists for the lifetime of a warm serverless instance.
let cache: { at: number; payload: CachePayload } | null = null
const TTL_MS = 60 * 1000

type CachePayload = {
  source: "api-football" | "seed"
  matches: NormalizedMatch[]
}

/**
 * GET /api/matches
 * Proxies API-Football (hiding the key) and falls back to seeded fixtures.
 */
export default async function handler(
  _req: VercelRequest,
  res: VercelResponse
) {
  try {
    const now = Date.now()
    if (!cache || now - cache.at > TTL_MS) {
      cache = { at: now, payload: await fetchFixtures() }
    }

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300"
    )
    res.status(200).json(cache.payload)
  } catch {
    res.status(500).json({ error: "Failed to load matches" })
  }
}
