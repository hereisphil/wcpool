import { formatDistanceToNow } from "date-fns"
import { ExternalLinkIcon, NewspaperIcon } from "lucide-react"

import { useNews } from "@/hooks/useNews"
import type { NewsArticle } from "@/types"
import { PageHeader } from "@/components/PageHeader"
import { EmptyState } from "@/components/EmptyState"
import { NewsListSkeleton } from "@/components/skeletons"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

function timeAgo(iso: string) {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true })
  } catch {
    return ""
  }
}

function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noreferrer noopener"
      className="group block focus-visible:outline-none"
    >
      <Card className="h-full overflow-hidden transition-shadow group-hover:ring-foreground/20 group-focus-visible:ring-2 group-focus-visible:ring-ring">
        {article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt=""
            loading="lazy"
            className="h-40 w-full object-cover"
          />
        ) : (
          <div className="flex h-40 w-full items-center justify-center bg-muted text-4xl">
            ⚽
          </div>
        )}
        <CardContent className="flex flex-1 flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary" className="truncate">
              {article.source}
            </Badge>
            <span className="shrink-0 text-xs text-muted-foreground">
              {timeAgo(article.publishedAt)}
            </span>
          </div>
          <h3 className="line-clamp-2 font-heading text-sm font-semibold leading-snug group-hover:text-primary">
            {article.title}
          </h3>
          {article.description ? (
            <p className="line-clamp-2 text-xs text-muted-foreground">
              {article.description}
            </p>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-medium text-primary">
            Read more
            <ExternalLinkIcon className="size-3" />
          </span>
        </CardContent>
      </Card>
    </a>
  )
}

export function News() {
  const { data: articles, isLoading, isError } = useNews()

  return (
    <div>
      <PageHeader
        title="World Cup News"
        description="The latest headlines from around the tournament."
      />

      {isLoading ? (
        <NewsListSkeleton />
      ) : isError ? (
        <EmptyState
          icon={NewspaperIcon}
          title="News is taking a breather"
          description="We couldn't load the feed right now. Add a NewsAPI key in your environment to enable live news."
        />
      ) : !articles || articles.length === 0 ? (
        <EmptyState
          icon={NewspaperIcon}
          title="No articles yet"
          description="Check back soon for the latest World Cup coverage."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  )
}
