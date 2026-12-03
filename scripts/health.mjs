// Health score: how actively a repo is built and maintained, measured from the GitHub API.
// The rules are documented in METHODOLOGY.md; keep the two in step.
const DAY = 86_400_000
const PAGE = 100

/** Metric weights. Missing metrics are left out and the rest are scaled up. */
export const WEIGHTS = {
  commits: 20,
  contributors: 15,
  issues: 15,
  prs: 15,
  cadence: 10,
  recency: 10,
  momentum: 15,
}

const isoDay = (d) => d.toISOString().slice(0, 10)
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / DAY)

function lastPage(link) {
  const m = /[?&]page=(\d+)[^>]*>;\s*rel="last"/.exec(link ?? "")
  return m ? Number(m[1]) : null
}

/**
 * A small GitHub client: core requests and throttled search requests.
 * Search allows 30 requests a minute with a token and 10 without, so calls are spaced out.
 */
export function makeGitHub(headers) {
  const searchGap = headers.Authorization ? 2_200 : 6_500
  let lastSearch = 0
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

  async function request(url, attempt = 0) {
    const res = await fetch(url, { headers })
    if ((res.status === 403 || res.status === 429) && attempt < 3) {
      // Secondary rate limit: wait as long as GitHub asks (or a minute), then try again.
      const wait = Number(res.headers.get("retry-after") || 60) * 1000
      await sleep(Math.min(wait, 90_000))
      return request(url, attempt + 1)
    }
    return res
  }

  return {
    async get(path) {
      const res = await request(`https://api.github.com${path}`)
      if (res.status === 409) return { data: [], link: null } // empty repository
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`)
      return { data: await res.json(), link: res.headers.get("link") }
    },
    async count(query) {
      const wait = lastSearch + searchGap - Date.now()
      if (wait > 0) await sleep(wait)
      lastSearch = Date.now()
      const res = await request(`https://api.github.com/search/issues?per_page=1&q=${encodeURIComponent(query)}`)
      if (!res.ok) throw new Error(`HTTP ${res.status} for search ${query}`)
      const d = await res.json()
      if (d.incomplete_results) throw new Error(`incomplete search results for ${query}`)
      return d.total_count
    },
  }
}

/** Raw health measurements for one repo. Throws if any request fails, so nothing is half-measured. */
export async function measureHealth(gh, repo, now = new Date()) {
  const since90 = new Date(now - 90 * DAY).toISOString()

  // Commits in the last 90 days: count from the last page, authors from the newest 100.
  const first = await gh.get(`/repos/${repo}/commits?since=${since90}&per_page=${PAGE}`)
  let commits90d = first.data.length
  const last = lastPage(first.link)
  if (last) {
    const tail = await gh.get(`/repos/${repo}/commits?since=${since90}&per_page=${PAGE}&page=${last}`)
    commits90d = (last - 1) * PAGE + tail.data.length
  }
  const authorOf = (c) => c.author?.login ?? c.commit?.author?.email ?? "unknown"
  const counts = new Map()
  for (const c of first.data) counts.set(authorOf(c), (counts.get(authorOf(c)) ?? 0) + 1)
  const authors = counts.size
  const topAuthorShare = first.data.length ? Math.max(...counts.values()) / first.data.length : null

  // Releases: count in the last 365 days (one page, so at most 100) and days since the newest.
  const { data: rel } = await gh.get(`/repos/${repo}/releases?per_page=${PAGE}`)
  const published = rel.filter((r) => !r.draft && r.published_at).map((r) => r.published_at).sort().reverse()
  const yearAgo = new Date(now - 365 * DAY).toISOString()
  const releases365 = published.filter((d) => d >= yearAgo).length
  const daysSinceRelease = published.length ? daysBetween(published[0], now) : null

  // Issues and pull requests opened 30–120 days ago, and how many were closed or merged.
  const window = `${isoDay(new Date(now - 120 * DAY))}..${isoDay(new Date(now - 30 * DAY))}`
  const issuesOpened = await gh.count(`repo:${repo} is:issue created:${window}`)
  const issuesClosed = issuesOpened ? await gh.count(`repo:${repo} is:issue is:closed created:${window}`) : 0
  const prsOpened = await gh.count(`repo:${repo} is:pr created:${window}`)
  const prsMerged = prsOpened ? await gh.count(`repo:${repo} is:pr is:merged created:${window}`) : 0

  return {
    commits90d,
    authors,
    topAuthorShare: topAuthorShare == null ? null : round(topAuthorShare, 3),
    releases365,
    releasesCapped: published.length === PAGE && published.at(-1) >= yearAgo,
    hasReleases: published.length > 0,
    daysSinceRelease,
    issuesOpened,
    issuesClosed,
    issueCloseRate: issuesOpened ? round(issuesClosed / issuesOpened, 3) : null,
    prsOpened,
    prsMerged,
    prMergeRate: prsOpened ? round(prsMerged / prsOpened, 3) : null,
    window,
  }
}

/** Stars gained per day over the last 30 days of our own snapshots, or null with fewer than two days. */
export function momentum(history, today) {
  const cutoff = isoDay(new Date(new Date(today) - 30 * DAY))
  const current = history.find((h) => h.date === today)
  const start = history.find((h) => h.date >= cutoff && h.date < today)
  if (!current || !start) return { momentum: null, momentumDays: null }
  const days = daysBetween(start.date, today)
  return { momentum: round((current.stars - start.stars) / days, 1), momentumDays: days }
}

function round(n, digits = 1) {
  const f = 10 ** digits
  return Math.round(n * f) / f
}

/** The value each metric is ranked on (higher is better), or undefined when it doesn't apply. */
function rankValue(key, m) {
  switch (key) {
    case "commits":
      return m.commits90d
    case "contributors":
      return m.authors
    case "issues":
      return m.issueCloseRate ?? undefined
    case "prs":
      return m.prMergeRate ?? undefined
    case "cadence":
      return m.releases365
    case "recency":
      // No release at all ranks below the oldest release.
      return m.hasReleases ? -m.daysSinceRelease : -Infinity
    case "momentum":
      return m.momentum ?? undefined
  }
}

/** Percentile of `v` among `values` (0 = lowest, 100 = highest, ties share the midpoint). */
export function percentile(v, values) {
  if (values.length < 2) return 50
  const below = values.filter((x) => x < v).length
  const equal = values.filter((x) => x === v).length
  return round((100 * (below + (equal - 1) / 2)) / (values.length - 1), 1)
}

/** Adds `health.pct` and `health.score` to every item in a category that has metrics. */
export function scoreCategory(items) {
  const withMetrics = items.filter((it) => it.health?.metrics)
  for (const key of Object.keys(WEIGHTS)) {
    const values = withMetrics.map((it) => rankValue(key, it.health.metrics)).filter((v) => v !== undefined)
    for (const it of withMetrics) {
      const v = rankValue(key, it.health.metrics)
      it.health.pct ??= {}
      it.health.pct[key] = v === undefined ? null : percentile(v, values)
    }
  }
  for (const it of items) {
    if (!it.health?.metrics) {
      it.health = { ...(it.health ?? {}), score: null }
      continue
    }
    let sum = 0
    let weight = 0
    for (const [key, w] of Object.entries(WEIGHTS)) {
      const p = it.health.pct[key]
      if (p == null) continue
      sum += p * w
      weight += w
    }
    it.health.score = weight ? round(sum / weight, 1) : null
  }
}
