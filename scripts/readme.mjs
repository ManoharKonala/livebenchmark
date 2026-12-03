// Renders README.md from data/leaderboard.json. Everything in it comes from the data; nothing is estimated.
const SITE = "https://v0-github-leaderboard-repo.vercel.app"
const REPO = "https://github.com/ManoharKonala/livebenchmark"
const fmt = (n) => n.toLocaleString("en-US")

function ago(iso, now) {
  const days = Math.floor((now - new Date(iso)) / 86_400_000)
  if (days < 1) return "today"
  if (days < 60) return `${days} d ago`
  if (days < 730) return `${Math.floor(days / 30)} mo ago`
  return `${Math.floor(days / 365)} y ago`
}

function move(it, firstRun) {
  // Nothing has moved on the first snapshot; "new" only marks a repo added to an existing board.
  if (it.rankDelta == null) return firstRun ? "–" : "new"
  if (it.rankDelta > 0) return `▲ ${it.rankDelta}`
  if (it.rankDelta < 0) return `▼ ${-it.rankDelta}`
  return "–"
}

function change(it) {
  if (it.stale) return "cached"
  if (it.starsDelta == null) return "–"
  return it.starsDelta > 0 ? `+${fmt(it.starsDelta)}` : fmt(it.starsDelta)
}

const cell = (s) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim()
const short = (s, n = 90) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s)

// shields.io static badge in the board's colours
function badge(label, message, color) {
  const part = (s) => encodeURIComponent(s).replace(/-/g, "--")
  return `https://img.shields.io/badge/${part(label)}-${part(message)}-${color}?style=flat-square&labelColor=0b0c0e`
}

function table(cat, now, open) {
  const firstRun = cat.items.every((it) => it.rankDelta == null)
  const rows = cat.items.map((it) => {
    const tags = [it.archived && "archived", it.stale && "cached"].filter(Boolean)
    const desc = it.description ? `<br><sub>${cell(short(it.description))}</sub>` : ""
    const tagText = tags.length ? ` <sub>\`${tags.join("` `")}\`</sub>` : ""
    return `| ${it.rank} | ${move(it, firstRun)} | **[${cell(it.name)}](${it.url})**${tagText}${desc} | ${fmt(it.stars)} | ${change(it)} | ${ago(it.pushedAt, now)} |`
  })
  const leader = cat.items[0]
  return [
    `<details${open ? " open" : ""}>`,
    `<summary><b>→ ${cat.title}</b> · ${cat.items.length} repos · led by ${leader.name} with ${fmt(leader.stars)} stars</summary>`,
    "",
    "| # | Move | Project | Stars | Change | Last push |",
    "|--:|:--:|---|--:|--:|--:|",
    ...rows,
    "",
    "</details>",
  ].join("\n")
}

export function renderReadme(data) {
  const now = new Date(data.generatedAt)
  const stamp = now.toISOString().replace("T", " ").slice(0, 16) + " UTC"
  const since = data.categories.flatMap((c) => c.items).find((it) => it.deltaSince)?.deltaSince
  const total = data.categories.reduce((n, c) => n + c.items.length, 0)
  return `<div align="center">

<a href="${SITE}"><img src="docs/board.svg" alt="LiveBenchmark board: the top five repos in each category by GitHub stars, updated ${stamp}" width="100%"></a>

<a href="${SITE}"><img alt="Open the live board" src="${badge("live board", "open", "ffd21f")}"></a>
<a href="${REPO}/actions/workflows/update-leaderboard.yml"><img alt="Daily update status" src="${REPO}/actions/workflows/update-leaderboard.yml/badge.svg"></a>
<img alt="${total} repos tracked" src="${badge("tracking", `${total} repos`, "f1efe7")}">
<img alt="Refreshed daily at 00:00 UTC" src="${badge("refreshed", "daily 00:00 UTC", "f1efe7")}">

</div>

# LiveBenchmark

A live departures board for open-source AI and developer tools. Every night a GitHub Action reads ${total} repos from the
GitHub API, ranks each category by stars and works out the real day-to-day change. This README, the board image above and
the [website](${SITE}) then update themselves.

## The full boards

<sub>Last updated ${stamp}. Change = stars gained${since ? ` since ${since}` : " since the previous snapshot"}. Move = places gained or lost since the last run. Last push = the most recent push to the repo.</sub>

${data.categories.map((c, i) => table(c, now, i === 0)).join("\n\n")}

## How it works

1. [\`data/repos.json\`](data/repos.json) lists the tracked repos by category.
2. Every day at 00:00 UTC a [GitHub Action](.github/workflows/update-leaderboard.yml) runs [\`scripts/update.mjs\`](scripts/update.mjs). It reads each repo from the GitHub REST API and saves the result, with 90 days of daily star counts, to [\`data/leaderboard.json\`](data/leaderboard.json).
3. Each category is ranked by stars. Change and movement come from the saved history, not estimates.
4. If a request fails, the repo keeps its last real numbers and is marked as cached. If more than 30% fail, nothing is saved and the run fails visibly.
5. This README, the [board image](docs/board.svg) and the [website](${SITE}) are all built from that one data file.

## Run it yourself

\`\`\`bash
pnpm install
GITHUB_TOKEN=<a token with no scopes> pnpm refresh   # refresh data, board image and README
pnpm dev                                             # site on http://localhost:3000
\`\`\`

Want a repo added or moved? Edit \`data/repos.json\` and open a pull request.

---

<sub>Built and maintained by [Manohar Konala](https://github.com/ManoharKonala) · [MIT License](LICENSE). Star counts come from the GitHub API and say how popular a project is, not how good it is.</sub>
`
}
