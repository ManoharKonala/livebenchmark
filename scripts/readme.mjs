// Renders README.md from data/leaderboard.json and data/bench.json. Everything in it comes from the data; nothing is estimated.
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
  // Nothing has moved on the first scored snapshot; "new" only marks a repo added to an existing board.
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
const pct = (n) => (n == null ? "–" : `${Math.round(n * 100)}%`)

// shields.io static badge in the board's colours
function badge(label, message, color) {
  const part = (s) => encodeURIComponent(s).replace(/-/g, "--")
  return `https://img.shields.io/badge/${part(label)}-${part(message)}-${color}?style=flat-square&labelColor=0b0c0e`
}

function score(it) {
  const s = it.health?.score
  if (s == null) return "–"
  return `**${Math.round(s)}**${it.health.stale ? " <sub>cached</sub>" : ""}`
}

function table(cat, now, open) {
  const firstRun = cat.items.every((it) => it.rankDelta == null)
  const rows = cat.items.map((it) => {
    const tags = [it.archived && "archived", it.stale && "cached"].filter(Boolean)
    const desc = it.description ? `<br><sub>${cell(short(it.description))}</sub>` : ""
    const tagText = tags.length ? ` <sub>\`${tags.join("` `")}\`</sub>` : ""
    const m = it.health?.metrics
    const facts = m
      ? `${fmt(m.commits90d)} · ${pct(m.issueCloseRate)} · ${pct(m.prMergeRate)} · ${m.releases365}${m.releasesCapped ? "+" : ""}`
      : "–"
    return `| ${it.rank} | ${move(it, firstRun)} | **[${cell(it.name)}](${it.url})**${tagText}${desc} | ${score(it)} | ${facts} | ${fmt(it.stars)} | ${change(it)} | ${ago(it.pushedAt, now)} |`
  })
  const leader = cat.items[0]
  const lead = leader.health?.score != null ? `led by ${leader.name} at ${Math.round(leader.health.score)}` : `led by ${leader.name}`
  return [
    `<details${open ? " open" : ""}>`,
    `<summary><b>→ ${cat.title}</b> · ${cat.items.length} repos · ${lead}</summary>`,
    "",
    "| # | Move | Project | Health | Commits · Issues closed · PRs merged · Releases | Stars | Change | Last push |",
    "|--:|:--:|---|--:|--:|--:|--:|--:|",
    ...rows,
    "",
    "</details>",
  ].join("\n")
}

function measured(data, bench) {
  if (!bench?.inference && !bench?.install) {
    return "The first install and inference measurements arrive after the next nightly run."
  }
  const nameOf = (repo) => data.categories.flatMap((c) => c.items).find((it) => it.repo === repo)?.name ?? repo
  const when = (s) => `${s.measuredAt.slice(0, 10)} on ${s.runner.cpu}, ${s.runner.cores} cores${s.stale ? " (cached: today's run failed)" : ""}`
  const out = []
  const inf = bench.inference
  if (inf) {
    const rows = [...inf.results].sort((a, b) => (b.tokensPerSec?.median ?? -1) - (a.tokensPerSec?.median ?? -1))
    out.push(
      "### CPU inference",
      "",
      `${inf.model.name}, the same prompt for every runtime, ${inf.settings.maxTokens} new tokens, ${inf.settings.threads} threads. Medians of ${inf.settings.runs} runs; measured ${when(inf)}.`,
      "",
      "| Runtime | Version | Model format | Tokens / s | Spread | First token | Peak memory |",
      "|---|---|---|--:|--:|--:|--:|",
      ...rows.map((r) =>
        r.ok
          ? `| **${nameOf(r.repo)}**${r.stale ? " <sub>cached</sub>" : ""} | \`${String(r.version).split(" ")[0]}\` | ${r.format} | **${r.tokensPerSec.median}** | ${r.tokensPerSec.min}–${r.tokensPerSec.max} | ${fmt(Math.round(r.firstTokenMs.median))} ms | ${fmt(r.peakMemoryMB)} MB |`
          : `| **${nameOf(r.repo)}** | – | – | – | – | – | not measured: ${cell(short(r.error ?? "", 80))} |`,
      ),
      "",
    )
  }
  const ins = bench.install
  if (ins) {
    const rows = [...ins.results].sort((a, b) => (a.installMB ?? Infinity) - (b.installMB ?? Infinity))
    out.push(
      "### Install and startup",
      "",
      `Latest release, fresh install (Python 3.11 with pip, or the official Linux build). Measured ${when(ins)}.`,
      "",
      "| Tool | Installs as | Version | Install size | Packages | Import / start time |",
      "|---|---|---|--:|--:|--:|",
      ...rows.map((r) => {
        if (!r.ok) return `| **${nameOf(r.repo)}** | \`${r.name}\` | – | – | – | not measured: ${cell(short(r.error ?? "", 80))} |`
        const t = r.importMs ?? r.startMs
        return `| **${nameOf(r.repo)}**${r.stale ? " <sub>cached</sub>" : ""} | \`${r.kind === "package" ? `pip install ${r.name}` : r.name}\` | \`${r.version}\` | ${fmt(Math.round(r.installMB))} MB | ${r.packages ?? "–"} | ${t ? `${fmt(Math.round(t.median))} ms` : "–"} |`
      }),
      "",
    )
  }
  out.push(
    "<details>",
    "<summary>Not measured, and why</summary>",
    "",
    ...Object.entries(bench.notMeasured ?? {}).map(([repo, why]) => `- **${nameOf(repo)}**: ${why}`),
    "- **vLLM inference**: needs a GPU; GitHub's free runners are CPU only",
    "- **IDEs and code editors**: mostly graphical apps with no fair headless test, so health score only",
    "",
    "</details>",
  )
  return out.join("\n")
}

export function renderReadme(data, bench = null) {
  const now = new Date(data.generatedAt)
  const stamp = now.toISOString().replace("T", " ").slice(0, 16) + " UTC"
  const total = data.categories.reduce((n, c) => n + c.items.length, 0)
  const w = data.weights ?? {}
  return `<div align="center">

<a href="${SITE}"><img src="docs/board.svg" alt="LiveBenchmark board: the top five repos in each category by health score, and CPU inference speed, updated ${stamp}" width="100%"></a>

<a href="${SITE}"><img alt="Open the live board" src="${badge("live board", "open", "ffd21f")}"></a>
<a href="${REPO}/actions/workflows/update-leaderboard.yml"><img alt="Daily update status" src="${REPO}/actions/workflows/update-leaderboard.yml/badge.svg"></a>
<a href="${REPO}/actions/workflows/bench.yml"><img alt="Nightly benchmark status" src="${REPO}/actions/workflows/bench.yml/badge.svg"></a>
<img alt="${total} repos tracked" src="${badge("tracking", `${total} repos`, "f1efe7")}">
<a href="LICENSE"><img alt="MIT License" src="${badge("license", "MIT", "f1efe7")}"></a>

</div>

# LiveBenchmark

A live benchmark of open-source AI and developer tools. Every night GitHub Actions measures ${total} projects three ways:

- **Health score.** How actively each project is built and maintained: commits, contributors, how many issues get
  closed and pull requests merged, how often it releases, and how fast it is gaining stars. Each board is ranked by it.
- **Install and startup.** The latest release is installed fresh on a standard runner, and its install size,
  dependency count and import or start time are measured.
- **CPU inference.** LLM runtimes generate text from the same model, with the same prompt and settings, on the same
  runner, and their speed and memory use are measured.

Stars are shown, but they only measure popularity and are not part of any score. The exact rules are in
[METHODOLOGY.md](METHODOLOGY.md). Nothing is estimated: a failed measurement is shown as missing.

## The boards

<sub>Last updated ${stamp}. Health is 0–100 relative to the other projects on the same board; weights: commits ${w.commits ?? "–"}, contributors ${w.contributors ?? "–"}, issues closed ${w.issues ?? "–"}, PRs merged ${w.prs ?? "–"}, release cadence ${w.cadence ?? "–"}, release recency ${w.recency ?? "–"}, momentum ${w.momentum ?? "–"}. Commits are from the last 90 days; issues and PRs were opened 30–120 days ago; releases are from the last 365 days.</sub>

${data.categories.map((c, i) => table(c, now, i === 0)).join("\n\n")}

## Measured on a GitHub runner

${measured(data, bench)}

## How it works

1. [\`data/repos.json\`](data/repos.json) lists the tracked repos by category, and [\`bench/targets.json\`](bench/targets.json) says how each tool is installed.
2. At 00:00 UTC [a workflow](.github/workflows/update-leaderboard.yml) runs [\`scripts/update.mjs\`](scripts/update.mjs): it reads every repo from the GitHub API, scores its health ([\`scripts/health.mjs\`](scripts/health.mjs)) and saves the result, with 90 days of history, to [\`data/leaderboard.json\`](data/leaderboard.json).
3. At 02:00 UTC [the benchmark workflow](.github/workflows/bench.yml) installs and runs the tools ([\`bench/\`](bench)) and saves the results to [\`data/bench.json\`](data/bench.json).
4. If a measurement fails, the last real value is kept and marked as cached. If more than 30% of the GitHub requests fail, nothing is saved and the run fails visibly.
5. This README, the [board image](docs/board.svg) and the [website](${SITE}) are all built from those two data files.

## Run it yourself

\`\`\`bash
pnpm install
GITHUB_TOKEN=<a token with no scopes> pnpm refresh     # health scores, board image and README
python bench/install_bench.py --out install.json        # install and startup (Linux)
pip install psutil && python bench/inference_bench.py --out inference.json
pnpm dev                                               # site on http://localhost:3000
\`\`\`

Want a repo added or measured differently? Edit \`data/repos.json\` or \`bench/targets.json\` and open a pull request.

---

<sub>Built and maintained by [Manohar Konala](https://github.com/ManoharKonala) · [MIT License](LICENSE).</sub>
`
}
