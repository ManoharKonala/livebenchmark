import leaderboard from "@/data/leaderboard.json"
import benchData from "@/data/bench.json"

// Shapes of data/leaderboard.json (scripts/update.mjs) and data/bench.json (bench/publish.py).
interface Metrics {
  commits90d: number
  authors: number
  topAuthorShare: number | null
  releases365: number
  releasesCapped: boolean
  hasReleases: boolean
  daysSinceRelease: number | null
  issuesOpened: number
  issueCloseRate: number | null
  prsOpened: number
  prMergeRate: number | null
  momentum: number | null
  momentumDays: number | null
}

interface Health {
  stale?: boolean
  metrics: Metrics | null
  pct?: Record<string, number | null>
  score: number | null
}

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
  health: Health
}

interface Category {
  id: string
  title: string
  items: Item[]
}

interface Spread {
  median: number
  min: number
  max: number
  n: number
}

interface Runner {
  cpu: string
  cores: number
  memoryGB: number | null
}

interface InstallRow {
  repo: string
  kind: "package" | "program"
  name: string
  ok: boolean
  stale?: boolean
  error?: string
  version?: string
  installMB?: number
  installSec?: number
  packages?: number
  downloadMB?: number
  importMs?: Spread
  startMs?: Spread
}

interface InferenceRow {
  repo: string
  runtime: string
  ok: boolean
  stale?: boolean
  error?: string
  version?: string
  format?: string
  tokensPerSec?: Spread
  firstTokenMs?: Spread
  peakMemoryMB?: number
}

interface Bench {
  updatedAt: string
  notMeasured: Record<string, string>
  install?: { measuredAt: string; runner: Runner; stale: boolean; results: InstallRow[] }
  inference?: {
    measuredAt: string
    runner: Runner
    stale: boolean
    model: { name: string }
    settings: { maxTokens: number; threads: number; runs: number }
    results: InferenceRow[]
  }
}

const data = leaderboard as unknown as { generatedAt: string; weights: Record<string, number>; categories: Category[] }
const bench = benchData as unknown as Bench
const METHOD = "https://github.com/ManoharKonala/livebenchmark/blob/main/METHODOLOGY.md"
const fmt = (n: number) => n.toLocaleString("en-US")
const DAY = 86_400_000

const installByRepo = new Map((bench.install?.results ?? []).filter((r) => r.ok).map((r) => [r.repo, r]))
const inferenceByRepo = new Map((bench.inference?.results ?? []).filter((r) => r.ok).map((r) => [r.repo, r]))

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

function StarsCell({ item }: { item: Item }) {
  const d = item.starsDelta
  return (
    <span className="r starcell">
      <span className="stars-n">{fmt(item.stars)}</span>
      {item.stale ? (
        <span className="delta flat" title="Request failed; showing the last real values">
          cached
        </span>
      ) : d == null ? (
        <span className="delta flat" title="Needs a second day of data">
          –
        </span>
      ) : (
        <span className={`delta ${d > 0 ? "up" : d < 0 ? "down" : "flat"}`} title={item.deltaSince ? `Since ${item.deltaSince}` : undefined}>
          {d > 0 ? "+" : ""}
          {fmt(d)}
        </span>
      )}
    </span>
  )
}

function Move({ delta, firstRun }: { delta: number | null; firstRun: boolean }) {
  // On the first scored snapshot nothing has moved yet; NEW only marks a repo added to an existing board.
  if (delta == null) return firstRun ? <span className="move flat">–</span> : <span className="move new">NEW</span>
  if (delta === 0) return <span className="move flat">–</span>
  return delta > 0 ? (
    <span className="move up" aria-label={`Up ${delta}`}>▲ {delta}</span>
  ) : (
    <span className="move down" aria-label={`Down ${-delta}`}>▼ {-delta}</span>
  )
}

const pct = (n: number | null) => (n == null ? "–" : `${Math.round(n * 100)}%`)

/** The seven health metrics with their raw values, in the order METHODOLOGY.md lists them. */
function metricRows(m: Metrics) {
  return [
    { key: "commits", label: "Commits, 90 days", value: fmt(m.commits90d) },
    { key: "contributors", label: "Contributors, last 100 commits", value: fmt(m.authors) },
    { key: "issues", label: "Issues closed", value: m.issueCloseRate == null ? "no issues" : `${pct(m.issueCloseRate)} of ${fmt(m.issuesOpened)}` },
    { key: "prs", label: "Pull requests merged", value: m.prMergeRate == null ? "no PRs" : `${pct(m.prMergeRate)} of ${fmt(m.prsOpened)}` },
    { key: "cadence", label: "Releases, 365 days", value: `${m.releases365}${m.releasesCapped ? "+" : ""}` },
    {
      key: "recency",
      label: "Latest release",
      value: !m.hasReleases ? "none" : m.daysSinceRelease === 0 ? "today" : `${m.daysSinceRelease} d ago`,
    },
    {
      key: "momentum",
      label: "Stars per day",
      value: m.momentum == null ? "from day 2" : `${m.momentum > 0 ? "+" : ""}${fmt(m.momentum)}`,
    },
  ]
}

function Breakdown({ item }: { item: Item }) {
  const m = item.health.metrics
  const install = installByRepo.get(item.repo)
  const infer = inferenceByRepo.get(item.repo)
  if (!m) return null
  return (
    <details className="why">
      <summary>
        <span>Score breakdown</span>
        {item.health.stale && <span className="tag">cached</span>}
      </summary>
      <div className="metrics">
        {metricRows(m).map((r) => {
          const p = item.health.pct?.[r.key] ?? null
          return (
            <div className="metric" key={r.key}>
              <span className="m-label">
                {r.label} <i>×{data.weights[r.key]}</i>
              </span>
              <span className="m-value">{r.value}</span>
              <span className="bar" aria-hidden="true">
                <span style={{ width: `${p ?? 0}%` }} />
              </span>
              <span className="m-pct">{p == null ? "not counted" : `beats ${Math.round(p)}% of the board`}</span>
            </div>
          )
        })}
        {install && (
          <div className="metric measured">
            <span className="m-label">Install, measured</span>
            <span className="m-value">{fmt(Math.round(install.installMB ?? 0))} MB</span>
            <span className="m-pct">
              {install.importMs ? `import ${fmt(Math.round(install.importMs.median))} ms` : ""}
              {install.startMs ? `start ${fmt(Math.round(install.startMs.median))} ms` : ""}
            </span>
          </div>
        )}
        {infer?.tokensPerSec && (
          <div className="metric measured">
            <span className="m-label">CPU inference, measured</span>
            <span className="m-value">{infer.tokensPerSec.median} tok/s</span>
            <span className="m-pct">first token {fmt(Math.round(infer.firstTokenMs!.median))} ms</span>
          </div>
        )}
      </div>
    </details>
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
        <span className="r">Health</span>
        <span className="r hide-sm">Stars</span>
        <span className="r hide-sm">Move</span>
        <span className="r hide-sm">Status</span>
      </div>
      <ol className="rows">
        {category.items.map((item, i) => {
          const st = status(item, now)
          const base = index * 120 + i * 70
          const score = item.health.score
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
              <span className="r score">
                <span className="sr-only">Health score {score ?? "not available"}</span>
                {score == null ? <span className="delta flat">–</span> : <Flaps text={String(Math.round(score)).padStart(2, "0")} delay={base + 120} />}
              </span>
              <div className="meta">
                <StarsCell item={item} />
                <span className="r">
                  <Move delta={item.rankDelta} firstRun={firstRun} />
                </span>
                <span className={`status ${st.cls}`}>{st.label}</span>
              </div>
              <Breakdown item={item} />
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function RunnerNote({ runner, at, stale }: { runner: Runner; at: string; stale: boolean }) {
  const date = new Date(at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" })
  return (
    <p className="runner">
      {stale && <span className="tag">cached</span>} Measured {date} {at.slice(11, 16)} UTC on {runner.cpu}, {runner.cores}{" "}
      cores{runner.memoryGB ? `, ${runner.memoryGB} GB` : ""}
    </p>
  )
}

const spread = (s: Spread, unit: string) => `${fmt(s.min)}–${fmt(s.max)} ${unit} over ${s.n} runs`
const shortVersion = (v?: string) => (v ?? "").split(" ")[0]

function Measured() {
  const inf = bench.inference
  const ins = bench.install
  const nameOf = (repo: string) => data.categories.flatMap((c) => c.items).find((it) => it.repo === repo)?.name ?? repo
  const infRows = [...(inf?.results ?? [])].sort(
    (a, b) => (b.tokensPerSec?.median ?? -1) - (a.tokensPerSec?.median ?? -1),
  )
  const insRows = [...(ins?.results ?? [])].sort((a, b) => (a.installMB ?? Infinity) - (b.installMB ?? Infinity))
  return (
    <>
      <section className="board measured" id="inference" aria-labelledby="inference-title">
        <div className="board-sign">
          <h2 id="inference-title">
            <span className="arrow" aria-hidden="true">→</span>CPU inference
          </h2>
          <span>Fastest first</span>
        </div>
        {inf ? (
          <>
            <p className="lede">
              Same model ({inf.model.name}), same prompt, {inf.settings.maxTokens} tokens, {inf.settings.threads} threads,
              median of {inf.settings.runs} runs.
            </p>
            <div className="cols bench-cols" aria-hidden="true">
              <span>#</span>
              <span>Runtime</span>
              <span className="r">Tokens / s</span>
              <span className="r hide-sm">First token</span>
              <span className="r hide-sm">Peak memory</span>
            </div>
            <ol className="rows">
              {infRows.map((r, i) => (
                <li key={r.repo} className={`row bench-row${r.ok && i === 0 ? " top" : ""}`}>
                  <span>{r.ok && <Flaps text={String(i + 1).padStart(2, "0")} className="rank" />}</span>
                  <div className="proj">
                    <div className="name">
                      <span className="bname">{nameOf(r.repo)}</span>
                      <span className="slug">{shortVersion(r.version)}</span>
                      {r.stale && <span className="tag">cached</span>}
                    </div>
                    <p className="desc">{r.ok ? `${r.format} · ${spread(r.tokensPerSec!, "tok/s")}` : `Not measured today: ${r.error}`}</p>
                  </div>
                  <span className="r">{r.ok ? <Flaps text={r.tokensPerSec!.median.toFixed(1)} /> : <span className="delta flat">–</span>}</span>
                  <div className="meta">
                    {r.ok && (
                      <>
                        <span className="r mono">
                          {fmt(Math.round(r.firstTokenMs!.median))} ms<i className="lbl"> to first token</i>
                        </span>
                        <span className="r mono">
                          {fmt(r.peakMemoryMB!)} MB<i className="lbl"> peak memory</i>
                        </span>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <RunnerNote runner={inf.runner} at={inf.measuredAt} stale={inf.stale} />
          </>
        ) : (
          <p className="lede">The first measurements arrive after tonight&apos;s run.</p>
        )}
      </section>

      <section className="board measured" id="install" aria-labelledby="install-title">
        <div className="board-sign">
          <h2 id="install-title">
            <span className="arrow" aria-hidden="true">→</span>Install &amp; startup
          </h2>
          <span>Lightest first</span>
        </div>
        {ins ? (
          <>
            <p className="lede">Latest release, fresh install on Python 3.11 or the official Linux build. Import and start times are medians of 5 runs.</p>
            <div className="cols bench-cols" aria-hidden="true">
              <span>#</span>
              <span>Tool</span>
              <span className="r">Install MB</span>
              <span className="r hide-sm">Packages</span>
              <span className="r hide-sm">Import / start</span>
            </div>
            <ol className="rows">
              {insRows.map((r, i) => (
                <li key={r.repo} className="row bench-row">
                  <span>{r.ok && <Flaps text={String(i + 1).padStart(2, "0")} className="rank" />}</span>
                  <div className="proj">
                    <div className="name">
                      <span className="bname">{nameOf(r.repo)}</span>
                      <span className="slug">
                        {r.kind === "package" ? `pip ${r.name}` : r.name} {shortVersion(r.version)}
                      </span>
                      {r.stale && <span className="tag">cached</span>}
                    </div>
                    <p className="desc">
                      {r.ok
                        ? r.kind === "package"
                          ? `Installed in ${r.installSec} s`
                          : `${fmt(r.downloadMB!)} MB download`
                        : `Not measured today: ${r.error}`}
                    </p>
                  </div>
                  <span className="r">{r.ok ? <Flaps text={fmt(Math.round(r.installMB!))} /> : <span className="delta flat">–</span>}</span>
                  <div className="meta">
                    {r.ok && (
                      <>
                        <span className="r mono">
                          {r.packages != null ? fmt(r.packages) : "–"}
                          <i className="lbl"> packages</i>
                        </span>
                        <span className="r mono">
                          {fmt(Math.round((r.importMs ?? r.startMs)!.median))} ms
                          <i className="lbl">{r.importMs ? " to import" : " to start"}</i>
                        </span>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <RunnerNote runner={ins.runner} at={ins.measuredAt} stale={ins.stale} />
          </>
        ) : (
          <p className="lede">The first measurements arrive after tonight&apos;s run.</p>
        )}
        <div className="not-measured">
          <h3>Not measured, and why</h3>
          <ul>
            {Object.entries(bench.notMeasured).map(([repo, why]) => (
              <li key={repo}>
                <b>{nameOf(repo)}</b> {why}
              </li>
            ))}
            <li>
              <b>vLLM inference</b> Needs a GPU; GitHub&apos;s free runners are CPU only
            </li>
            <li>
              <b>Editors</b> Mostly graphical apps with no fair headless test, so health score only
            </li>
          </ul>
        </div>
      </section>
    </>
  )
}

export default function HomePage() {
  const now = new Date(data.generatedAt)
  const items = data.categories.flatMap((c) => c.items)
  const date = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" })
  const time = now.toISOString().slice(11, 16)
  const short: Record<string, string> = { llm: "LLM", agents: "Agents", editors: "Editors" }
  const leaders = data.categories.map((c) => ({ title: short[c.id] ?? c.title, top: c.items[0] }))
  const fastest = [...(bench.inference?.results ?? [])]
    .filter((r) => r.ok)
    .sort((a, b) => b.tokensPerSec!.median - a.tokensPerSec!.median)[0]

  return (
    <main className="wrap">
      <header className="head">
        <div className="head-top">
          <div className="mark">
            <span className="mark-tile" aria-hidden="true">LB</span>
            <div>
              <h1>LiveBenchmark</h1>
              <p>Open-source AI and dev tools, measured every night</p>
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
        {leaders.map((l) => (
          <span key={l.title}>
            {l.title} lead <b>{l.top.name}</b> {l.top.health.score != null && <>· {Math.round(l.top.health.score)}</>}
          </span>
        ))}
        {fastest && (
          <span>
            Fastest on CPU <b>{inferenceName(fastest)}</b> <span className="up">{fastest.tokensPerSec!.median} tok/s</span>
          </span>
        )}
      </div>

      <nav className="signs" aria-label="Boards">
        {data.categories.map((c) => (
          <a key={c.id} href={`#${c.id}`}>
            {c.title} <span className="n">{c.items.length}</span>
          </a>
        ))}
        <a href="#inference">Measured</a>
      </nav>

      <p className="intro">
        Each board is ranked by a <b>health score</b> from 0 to 100: how actively a project is built and maintained,
        compared with the other projects on its board. Stars are shown but don&apos;t count. Open a row to see the seven
        measurements behind its score. <a href={METHOD}>How it&apos;s measured</a>
      </p>

      {data.categories.map((c, i) => (
        <Board key={c.id} category={c} index={i} now={now} />
      ))}

      <Measured />

      <footer className="foot">
        <div>
          <h3>How it works</h3>
          <p>
            Every night GitHub Actions reads each repo from the GitHub API, scores its health, then installs and runs the
            tools on a standard runner. Nothing is estimated: a failed measurement is shown as missing.
          </p>
        </div>
        <div>
          <h3>Method</h3>
          <p>
            Weights, windows and known limits are in <a href={METHOD}>METHODOLOGY.md</a>. Status shows the last push:
            Active within 14 days, Slowing within 4 months, then Quiet.
          </p>
        </div>
        <div>
          <h3>Built by</h3>
          <p>
            <a href="https://github.com/ManoharKonala">Manohar Konala</a> ·{" "}
            <a href="https://github.com/ManoharKonala/livebenchmark">Source on GitHub</a> · MIT License
          </p>
        </div>
      </footer>
    </main>
  )
}

function inferenceName(r: InferenceRow) {
  return data.categories.flatMap((c) => c.items).find((it) => it.repo === r.repo)?.name ?? r.runtime
}
