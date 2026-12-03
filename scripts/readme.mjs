// Renders README.md from data/leaderboard.json. Everything in it comes from the data; nothing is estimated.
const SITE = "https://v0-github-leaderboard-repo.vercel.app"
const fmt = (n) => n.toLocaleString("en-US")

function ago(iso, now) {
  const days = Math.floor((now - new Date(iso)) / 86_400_000)
  if (days < 1) return "today"
  if (days < 60) return `${days} d ago`
  if (days < 730) return `${Math.floor(days / 30)} mo ago`
  return `${Math.floor(days / 365)} y ago`
}

function move(it) {
  if (it.rankDelta == null) return "new"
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

function table(cat, now) {
  const rows = cat.items.map((it) => {
    const tags = [it.archived && "archived", it.stale && "cached"].filter(Boolean)
    const desc = it.description ? `<br><sub>${cell(short(it.description))}</sub>` : ""
    const tagText = tags.length ? ` <sub>\`${tags.join("` `")}\`</sub>` : ""
    return `| ${it.rank} | ${move(it)} | **[${cell(it.name)}](${it.url})**${tagText}${desc} | ${fmt(it.stars)} | ${change(it)} | ${ago(it.pushedAt, now)} |`
  })
  return [
    `### ${cat.title}`,
    "",
    "| # | Move | Project | Stars | Change | Last push |",
    "|--:|:--:|---|--:|--:|--:|",
    ...rows,
  ].join("\n")
}

export function renderReadme(data) {
  const now = new Date(data.generatedAt)
  const stamp = now.toISOString().replace("T", " ").slice(0, 16) + " UTC"
  const since = data.categories.flatMap((c) => c.items).find((it) => it.deltaSince)?.deltaSince
  return `# LiveBenchmark

Open-source AI and developer tools, ranked by GitHub stars and refreshed every day.

**[Open the live leaderboard](${SITE})** · Last updated ${stamp} · ${data.categories.reduce((n, c) => n + c.items.length, 0)} repos tracked

${data.categories.map((c) => table(c, now)).join("\n\n")}

<sub>Change = stars gained${since ? ` since ${since}` : " since the previous snapshot"}. Move = places gained or lost in the ranking since the last run. Last push = the most recent push to the repo.</sub>

## How it works

1. [\`data/repos.json\`](data/repos.json) lists the tracked repos by category.
2. Every day at 00:00 UTC a [GitHub Action](.github/workflows/update-leaderboard.yml) runs [\`scripts/update.mjs\`](scripts/update.mjs). It reads each repo from the GitHub REST API and saves the result, with 90 days of daily star counts, to [\`data/leaderboard.json\`](data/leaderboard.json).
3. Each category is ranked by stars. Change and movement come from the saved history, not estimates.
4. If a request fails, the repo keeps its last real numbers and is marked as cached. If more than 30% fail, nothing is saved and the run fails visibly.
5. This README and the [website](${SITE}) are both built from that one data file.

## Run it yourself

\`\`\`bash
pnpm install
GITHUB_TOKEN=<a token with no scopes> node scripts/update.mjs   # refresh data and README
pnpm dev                                                    # site on http://localhost:3000
\`\`\`

Want a repo added or moved? Edit \`data/repos.json\` and open a pull request.

---

<sub>Built and maintained by [Manohar Konala](https://github.com/ManoharKonala). Star counts come from the GitHub API and say how popular a project is, not how good it is.</sub>
`
}
