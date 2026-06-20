import { useQuery } from "@tanstack/react-query"

import type { NewsArticle } from "@/types"

/** Fetches World Cup news via the serverless proxy (which hides the API key
 * and falls back gracefully when no key is configured). */
export function useNews() {
  return useQuery({
    queryKey: ["news"],
    staleTime: 10 * 60 * 1000,
    queryFn: async (): Promise<NewsArticle[]> => {
      const res = await fetch("/api/news")
      if (!res.ok) {
        throw new Error("Failed to load news")
      }
      const json = (await res.json()) as { articles?: NewsArticle[] }
      return json.articles ?? []
    },
  })
}
