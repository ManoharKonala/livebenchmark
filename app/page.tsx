import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bot, Calendar, Code, ExternalLink, Trophy, type LucideIcon } from "lucide-react"
import leaderboard from "@/data/leaderboard.json"

// Shape of data/leaderboard.json, written daily by scripts/update.mjs.
interface LeaderboardItem {
  id: number
  name: string
  repo: string
  url: string
  description: string
  stars: number
  archived: boolean
  stale: boolean
  pushedAt: string
  rank: number
  rankDelta: number | null
  starsDelta: number | null
}

interface Category {
  id: string
  title: string
  items: LeaderboardItem[]
}

const data = leaderboard as { generatedAt: string; categories: Category[] }
const icons: Record<string, LucideIcon> = { llm: Bot, agents: Trophy, editors: Code }
const fmt = (n: number) => n.toLocaleString("en-US")

function RankMove({ delta }: { delta: number | null }) {
  if (delta == null || delta === 0) return <span className="text-gray-400">→</span>
  return delta > 0 ? (
    <span className="text-green-600" title={`Up ${delta}`}>↗</span>
  ) : (
    <span className="text-red-500" title={`Down ${-delta}`}>↘</span>
  )
}

function StarChange({ item }: { item: LeaderboardItem }) {
  if (item.stale) return <span className="text-xs text-muted-foreground">cached</span>
  if (item.starsDelta == null) return null
  const up = item.starsDelta > 0
  return (
    <div className={`text-xs ${up ? "text-green-600" : item.starsDelta < 0 ? "text-red-500" : "text-muted-foreground"}`}>
      {up ? "+" : ""}
      {fmt(item.starsDelta)}
    </div>
  )
}

function LeaderboardCard({ category }: { category: Category }) {
  const Icon = icons[category.id] ?? Trophy
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="h-5 w-5" />
          {category.title}
        </CardTitle>
        <CardDescription>Ranked by GitHub stars</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {category.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 p-3 rounded-lg border bg-card">
              <div className="flex items-center gap-3 min-w-0">
                <Badge variant={item.rank <= 3 ? "default" : "secondary"} className="min-w-8 justify-center">
                  {item.rank}
                </Badge>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold">{item.name}</h3>
                    <RankMove delta={item.rankDelta} />
                    {item.archived && <Badge variant="outline">archived</Badge>}
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:text-blue-700"
                      aria-label={`${item.repo} on GitHub`}
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-sm font-medium">{fmt(item.stars)}</div>
                <StarChange item={item} />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default function HomePage() {
  const updated = new Date(data.generatedAt)
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            AI & Development Tools Leaderboard
          </h1>
          <p className="text-lg text-muted-foreground mb-2">Open-source AI and developer tools, ranked by GitHub stars</p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            Last updated {updated.toISOString().slice(0, 16).replace("T", " ")} UTC
          </div>
        </div>

        <div className="grid gap-8">
          {data.categories.map((c) => (
            <LeaderboardCard key={c.id} category={c} />
          ))}
        </div>

        <div className="mt-8 text-center text-sm text-muted-foreground space-y-1">
          <p>Data from the GitHub REST API, refreshed every day at 00:00 UTC.</p>
          <p>
            Built by{" "}
            <a className="underline" href="https://github.com/ManoharKonala">
              Manohar Konala
            </a>{" "}
            ·{" "}
            <a className="underline" href="https://github.com/ManoharKonala/livebenchmark">
              Source
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
