// Fetches live GitHub data for every repo in data/repos.json, then writes data/leaderboard.json, docs/board.svg and README.md.
// Run with: node scripts/update.mjs   (set GITHUB_TOKEN for 5,000 requests/hour instead of 60)
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { renderReadme } from "./readme.mjs"
import { renderBoardSvg } from "./board-svg.mjs"

const REPOS_FILE = new URL("../data/repos.json", import.meta.url)
const OUT_FILE = new URL("../data/leaderboard.json", import.meta.url)
const README_FILE = new URL("../README.md", import.meta.url)
const BOARD_SVG = new URL("../docs/board.svg", import.meta.url)
// If more than this share of requests fail, keep yesterday's data and fail the run.
const MAX_FAILURE_SHARE = 0.3
// Days of daily star counts kept per repo; enough for weekly and monthly trends.
const HISTORY_DAYS = 90

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "livebenchmark-updater",
  "X-GitHub-Api-Version": "2022-11-28",
}
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

async function readJson(url, fallback) {
  try {
    return JSON.parse(await readFile(url, "utf8"))
  } catch {
    return fallback
  }
}

// fetch follows the 301 GitHub sends for renamed or transferred repos.
async function fetchRepo(repo) {
  const res = await fetch(`https://api.github.com/repos/${repo}`, { headers })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${repo}`)
  const d = await res.json()
  if (d.full_name.toLowerCase() !== repo.toLowerCase()) {
    console.warn(`note: ${repo} has moved to ${d.full_name}; update data/repos.json`)
  }
  return {
    id: d.id,
    repo: d.full_name,
    url: d.html_url,
    description: d.description ?? "",
    stars: d.stargazers_count,
    forks: d.forks_count,
    language: d.language,
    archived: d.archived,
    pushedAt: d.pushed_at,
  }
}

async function main() {
  const config = await readJson(REPOS_FILE, null)
  if (!config) throw new Error("data/repos.json is missing or invalid")
  const previous = await readJson(OUT_FILE, { categories: [] })
  const prevItems = previous.categories.flatMap((c) => c.items)
  // Match by GitHub's numeric id first, so a renamed repo keeps its history.
  const prevById = new Map(prevItems.map((it) => [it.id, it]))
  const prevByRepo = new Map(prevItems.map((it) => [it.repo.toLowerCase(), it]))
  const today = new Date().toISOString().slice(0, 10)

  let total = 0
  const failures = []
  const categories = []
  for (const cat of config.categories) {
    const items = []
    for (const { repo, name } of cat.repos) {
      total++
      try {
        const live = await fetchRepo(repo)
        const prev = prevById.get(live.id) ?? prevByRepo.get(repo.toLowerCase())
        const history = (prev?.history ?? []).filter((h) => h.date !== today)
        // Change since the most recent earlier day we have, not since an arbitrary guess.
        const before = history.at(-1)
        history.push({ date: today, stars: live.stars })
        items.push({
          name,
          ...live,
          stale: false,
          starsDelta: before ? live.stars - before.stars : null,
          deltaSince: before?.date ?? null,
          prevRank: prev?.rank ?? null,
          history: history.slice(-HISTORY_DAYS),
        })
      } catch (err) {
        failures.push(`${repo}: ${err.message}`)
        // Never invent numbers: reuse the last real values, marked stale, or leave the row out.
        const last = prevByRepo.get(repo.toLowerCase())
        if (last) items.push({ ...last, name, stale: true, starsDelta: null, deltaSince: null, prevRank: last.rank })
      }
    }
    items.sort((a, b) => b.stars - a.stars)
    items.forEach((it, i) => {
      it.rank = i + 1
      // Positive means the repo climbed since the last run.
      it.rankDelta = it.prevRank == null ? null : it.prevRank - it.rank
    })
    categories.push({ id: cat.id, title: cat.title, items })
  }

  if (failures.length) console.warn(`${failures.length} of ${total} requests failed:\n  ${failures.join("\n  ")}`)
  if (failures.length > total * MAX_FAILURE_SHARE) {
    throw new Error("too many failed requests; keeping the previous data")
  }

  const out = { generatedAt: new Date().toISOString(), source: "GitHub REST API", categories }
  await writeFile(OUT_FILE, JSON.stringify(out, null, 2) + "\n")
  console.log(`wrote data/leaderboard.json: ${total - failures.length} live, ${failures.length} failed`)
  await mkdir(new URL("../docs/", import.meta.url), { recursive: true })
  await writeFile(BOARD_SVG, renderBoardSvg(out))
  await writeFile(README_FILE, renderReadme(out))
  console.log("wrote docs/board.svg and README.md")
}

main().catch((err) => {
  console.error(`update failed: ${err.message}`)
  process.exit(1)
})
