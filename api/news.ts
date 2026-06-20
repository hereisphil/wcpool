import type { VercelRequest, VercelResponse } from "@vercel/node"

type NewsArticle = {
  id: string
  title: string
  description: string | null
  url: string
  imageUrl: string | null
  source: string
  publishedAt: string
}

let cache: { at: number; articles: NewsArticle[] } | null = null
const TTL_MS = 10 * 60 * 1000

type NewsApiArticle = {
  title: string
  description: string | null
  url: string
  urlToImage: string | null
  publishedAt: string
  source: { name: string }
}

/**
 * GET /api/news
 * Proxies NewsAPI.org (hiding the key). Returns an empty list when no key is
 * configured so the UI can show a friendly empty state.
 */
export default async function handler(
  _req: VercelRequest,
  res: VercelResponse
) {
  const key = process.env.NEWS_API_KEY

  if (!key) {
    res.status(200).json({ source: "none", articles: [] })
    return
  }

  try {
    const now = Date.now()
    if (cache && now - cache.at < TTL_MS) {
      res.setHeader("Cache-Control", "public, s-maxage=600")
      res.status(200).json({ source: "newsapi", articles: cache.articles })
      return
    }

    const query = encodeURIComponent(
      '"World Cup 2026" OR "FIFA World Cup" OR "World Cup"'
    )
    const url = `https://newsapi.org/v2/everything?q=${query}&language=en&sortBy=publishedAt&pageSize=24`

    const apiRes = await fetch(url, {
      headers: { "X-Api-Key": key },
    })
    if (!apiRes.ok) throw new Error(`NewsAPI ${apiRes.status}`)

    const json = (await apiRes.json()) as { articles?: NewsApiArticle[] }
    const articles: NewsArticle[] = (json.articles ?? [])
      .filter((a) => a.title && a.url)
      .map((a, index) => ({
        id: `${a.url}-${index}`,
        title: a.title,
        description: a.description,
        url: a.url,
        imageUrl: a.urlToImage,
        source: a.source?.name ?? "News",
        publishedAt: a.publishedAt,
      }))

    cache = { at: now, articles }
    res.setHeader("Cache-Control", "public, s-maxage=600")
    res.status(200).json({ source: "newsapi", articles })
  } catch {
    res.status(200).json({ source: "error", articles: cache?.articles ?? [] })
  }
}
