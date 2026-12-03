import leaderboard from "@/data/leaderboard.json"

// Shape of data/leaderboard.json, written daily by scripts/update.mjs.
interface Item {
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
  deltaSince: string | null
}

interface Category {
  id: string
  title: string
  items: Item[]
}

const data = leaderboard as { generatedAt: string; categories: Category[] }
const fmt = (n: number) => n.toLocaleString("en-US")
const DAY = 86_400_000

// How recently the repo was pushed to, measured from the snapshot time so the page is deterministic.
function status(item: Item, now: Date) {
  if (item.archived) return { cls: "archived", label: "Archived" }
  const days = (now.getTime() - new Date(item.pushedAt).getTime()) / DAY
  if (days <= 14) return { cls: "active", label: "Active" }
  if (days <= 120) return { cls: "slowing", label: "Slowing" }
  return { cls: "quiet", label: "Quiet" }
}

/** Renders text as split-flap tiles. `delay` staggers the flip-in animation (ms). */
function Flaps({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={`flaps ${className}`} aria-hidden="true">
      {[...text].map((ch, i) => (
        <span
          key={i}
          className={/[0-9A-Z]/.test(ch) ? "flap" : "flap sep"}
          style={{ "--d": delay + i * 45 } as React.CSSProperties}
        >
          {ch}
        </span>
      ))}
    </span>
  )
}

function Change({ item }: { item: Item }) {
  if (item.stale) return <span className="delta flat" title="Request failed; showing the last real values">cached</span>
  if (item.starsDelta == null) return <span className="delta flat" title="Needs a second day of data">–</span>
  const d = item.starsDelta
  const cls = d > 0 ? "up" : d < 0 ? "down" : "flat"
  return (
    <span className={`delta ${cls}`} title={item.deltaSince ? `Since ${item.deltaSince}` : undefined}>
      {d > 0 ? "+" : ""}
      {fmt(d)}
    </span>
  )
}

function Move({ delta, firstRun }: { delta: number | null; firstRun: boolean }) {
  // On the very first snapshot nothing has moved yet; NEW only marks a repo added to an existing board.
  if (delta == null) return firstRun ? <span className="move flat">–</span> : <span className="move new">NEW</span>
  if (delta === 0) return <span className="move flat">–</span>
  return delta > 0 ? (
    <span className="move up" aria-label={`Up ${delta}`}>▲ {delta}</span>
  ) : (
    <span className="move down" aria-label={`Down ${-delta}`}>▼ {-delta}</span>
  )
}

function Board({ category, index, now }: { category: Category; index: number; now: Date }) {
  const firstRun = category.items.every((it) => it.rankDelta == null)
  return (
    <section className="board" id={category.id} aria-labelledby={`${category.id}-title`}>
      <div className="board-sign">
        <h2 id={`${category.id}-title`}>
          <span className="arrow" aria-hidden="true">→</span>
          {category.title}
        </h2>
        <span>Board {index + 1}</span>
      </div>
      <div className="cols" aria-hidden="true">
        <span>#</span>
        <span>Project</span>
        <span className="r">Stars</span>
        <span className="r hide-sm">Change</span>
        <span className="r hide-sm">Move</span>
        <span className="r hide-sm">Status</span>
      </div>
      <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {category.items.map((item, i) => {
          const st = status(item, now)
          const base = index * 120 + i * 70
          return (
            <li key={item.id} className={`row${item.rank <= 3 ? " top" : ""}${item.archived ? " is-archived" : ""}`}>
              <span>
                <span className="sr-only">Rank {item.rank}</span>
                <Flaps text={String(item.rank).padStart(2, "0")} className="rank" delay={base} />
              </span>
              <div className="proj">
                <div className="name">
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {item.name}
                  </a>
                  <span className="slug">{item.repo}</span>
                </div>
                {item.description && <p className="desc">{item.description}</p>}
              </div>
              <span className="r stars">
                <span className="sr-only">{fmt(item.stars)} stars</span>
                <Flaps text={fmt(item.stars)} delay={base + 120} />
              </span>
              <div className="meta">
                <span className="r">
                  <Change item={item} />
                </span>
                <span className="r">
                  <Move delta={item.rankDelta} firstRun={firstRun} />
                </span>
                <span className={`status ${st.cls}`}>{st.label}</span>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default function HomePage() {
  const now = new Date(data.generatedAt)
  const items = data.categories.flatMap((c) => c.items)
  const totalStars = items.reduce((n, it) => n + it.stars, 0)
  const gainers = items.filter((it) => (it.starsDelta ?? 0) > 0).sort((a, b) => b.starsDelta! - a.starsDelta!)
  const top = gainers[0]
  const since = items.find((it) => it.deltaSince)?.deltaSince
  const date = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" })
  const time = now.toISOString().slice(11, 16)

  return (
    <main className="wrap">
      <header className="head">
        <div className="head-top">
          <div className="mark">
            <span className="mark-tile" aria-hidden="true">LB</span>
            <div>
              <h1>LiveBenchmark</h1>
              <p>Open-source AI and dev tools, ranked by GitHub stars</p>
            </div>
          </div>
          <dl className="clock">
            <dt>Updated</dt>
            <dd>
              <span className="live">
                {date} {time} UTC
              </span>
            </dd>
            <dt>Next board</dt>
            <dd>00:00 UTC</dd>
            <dt>Tracking</dt>
            <dd>{items.length} repos</dd>
          </dl>
        </div>
      </header>

      <div className="strip">
        <span>
          <b>{fmt(totalStars)}</b> stars on the board
        </span>
        {top ? (
          <span>
            Fastest climber <b>{top.name}</b> <span className="up">+{fmt(top.starsDelta!)}</span>
            {since ? ` since ${since}` : ""}
          </span>
        ) : (
          <span>Daily changes appear after the second snapshot</span>
        )}
        <span>
          {items.filter((it) => it.archived).length} archived · {items.filter((it) => it.stale).length} cached
        </span>
      </div>

      <nav className="signs" aria-label="Boards">
        {data.categories.map((c) => (
          <a key={c.id} href={`#${c.id}`}>
            {c.title} <span className="n">{c.items.length}</span>
          </a>
        ))}
      </nav>

      {data.categories.map((c, i) => (
        <Board key={c.id} category={c} index={i} now={now} />
      ))}

      <footer className="foot">
        <div>
          <h3>How it works</h3>
          <p>
            Every day at 00:00 UTC a GitHub Action reads each repo from the GitHub REST API. Change and movement come
            from saved daily history, never estimates.
          </p>
        </div>
        <div>
          <h3>Status</h3>
          <p>Active: pushed in the last 14 days. Slowing: within 4 months. Quiet: longer ago. Archived: read-only.</p>
        </div>
        <div>
          <h3>Built by</h3>
          <p>
            <a href="https://github.com/ManoharKonala">Manohar Konala</a> ·{" "}
            <a href="https://github.com/ManoharKonala/livebenchmark">Source on GitHub</a>
          </p>
          <p>Stars show popularity, not quality.</p>
        </div>
      </footer>
    </main>
  )
}
