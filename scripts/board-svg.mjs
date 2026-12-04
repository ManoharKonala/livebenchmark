// Draws the top of each board, and the CPU inference results, as an SVG for the README in the site's split-flap style.
// GitHub shows SVGs through <img>, so web fonts can't load: the font stacks fall back to system faces.
const W = 900
const PAD = 24
const SIGN_H = 40
const ROW_H = 38
const TOP_N = 5
const TILE_W = 17
const TILE_H = 26
const GAP = 2

const C = {
  board: "#0b0c0e",
  row: "#15171c",
  rowAlt: "#121418",
  rule: "#23262d",
  flap: "#1d2026",
  flapHi: "#262a31",
  ink: "#f1efe7",
  ink2: "#b9b8b1",
  muted: "#7d7f86",
  sign: "#ffd21f",
  signInk: "#111111",
  up: "#3fd47c",
  down: "#ff5c4d",
}
const MONO = `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
const COND = `'Barlow Condensed', 'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', Arial, sans-serif`

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const fmt = (n) => n.toLocaleString("en-US")
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s)

/** Split-flap tiles for `text`, right-aligned to `right` when `align` is "end". */
function flaps(text, x, y, { align = "start", yellow = false, delay = 0 } = {}) {
  const chars = [...text]
  const widths = chars.map((ch) => (/[0-9A-Z]/.test(ch) ? TILE_W : 7))
  const total = widths.reduce((a, b) => a + b + GAP, -GAP)
  let cx = align === "end" ? x - total : x
  let out = ""
  chars.forEach((ch, i) => {
    const w = widths[i]
    if (w === TILE_W) {
      const top = yellow ? C.sign : C.flapHi
      const bot = yellow ? "#f2c400" : C.flap
      out +=
        `<g class="t" style="animation-delay:${delay + i * 45}ms">` +
        `<rect x="${cx}" y="${y}" width="${w}" height="${TILE_H / 2}" rx="2" fill="${top}"/>` +
        `<rect x="${cx}" y="${y + TILE_H / 2}" width="${w}" height="${TILE_H / 2}" rx="2" fill="${bot}"/>` +
        `<rect x="${cx}" y="${y + TILE_H / 2 - 0.5}" width="${w}" height="1" fill="#000" opacity="${yellow ? 0.15 : 0.6}"/>` +
        `<text x="${cx + w / 2}" y="${y + TILE_H / 2 + 6}" text-anchor="middle" class="fl" fill="${yellow ? C.signInk : "#f4f2ea"}">${esc(ch)}</text>` +
        `</g>`
    } else {
      out += `<text x="${cx + w / 2}" y="${y + TILE_H / 2 + 6}" text-anchor="middle" class="fl" fill="${C.muted}">${esc(ch)}</text>`
    }
    cx += w + GAP
  })
  return out
}

export function renderBoardSvg(data, bench = null) {
  const now = new Date(data.generatedAt)
  const stamp = `${now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })} ${now.toISOString().slice(11, 16)} UTC`
  let y = 78
  let body = ""
  const sign = (title, right) => {
    body += `<rect x="${PAD}" y="${y}" width="${W - PAD * 2}" height="${SIGN_H}" fill="${C.sign}"/>`
    body += `<text x="${PAD + 14}" y="${y + 28}" class="sign">→ ${esc(title.toUpperCase())}</text>`
    body += `<text x="${W - PAD - 14}" y="${y + 25}" text-anchor="end" class="small" fill="${C.signInk}">${esc(right)}</text>`
    y += SIGN_H
  }
  const rowBg = (i) => {
    body += `<rect x="${PAD}" y="${y}" width="${W - PAD * 2}" height="${ROW_H}" fill="${i % 2 ? C.rowAlt : C.row}"/>`
    body += `<rect x="${PAD}" y="${y + ROW_H - 1}" width="${W - PAD * 2}" height="1" fill="${C.rule}"/>`
  }

  data.categories.forEach((cat, ci) => {
    sign(cat.title, `TOP ${TOP_N} OF ${cat.items.length} · HEALTH`)
    cat.items.slice(0, TOP_N).forEach((it, i) => {
      const base = ci * 150 + i * 80
      rowBg(i)
      body += flaps(String(it.rank).padStart(2, "0"), PAD + 12, y + 6, { yellow: it.rank <= 3, delay: base })
      body += `<text x="${PAD + 64}" y="${y + 25}" class="name" fill="${it.archived ? C.muted : C.ink}">${esc(cut(it.name.toUpperCase(), 24))}</text>`
      body += `<text x="${PAD + 300}" y="${y + 24}" class="small" fill="${C.muted}">${esc(cut(it.repo, 30))}${it.archived ? "  · ARCHIVED" : ""}</text>`
      body += `<text x="${W - PAD - 70}" y="${y + 24}" text-anchor="end" class="small" fill="${C.muted}">${fmt(it.stars)} ★</text>`
      const score = it.health?.score
      body += score == null
        ? `<text x="${W - PAD - 14}" y="${y + 24}" text-anchor="end" class="delta" fill="${C.muted}">–</text>`
        : flaps(String(Math.round(score)).padStart(2, "0"), W - PAD - 14, y + 6, { align: "end", delay: base + 120 })
      y += ROW_H
    })
    y += 18
  })

  const runs = (bench?.inference?.results ?? []).filter((r) => r.ok).sort((a, b) => b.tokensPerSec.median - a.tokensPerSec.median)
  if (runs.length) {
    sign("CPU inference", `${bench.inference.model.name.toUpperCase()} · TOKENS/S`)
    runs.forEach((r, i) => {
      rowBg(i)
      body += flaps(String(i + 1).padStart(2, "0"), PAD + 12, y + 6, { yellow: i === 0, delay: 900 + i * 80 })
      body += `<text x="${PAD + 64}" y="${y + 25}" class="name" fill="${C.ink}">${esc(r.runtime.toUpperCase())}</text>`
      body += `<text x="${PAD + 300}" y="${y + 24}" class="small" fill="${C.muted}">${esc(cut(String(r.version).split(" ")[0], 18))} · ${esc(r.format.split(",")[0])}</text>`
      body += `<text x="${W - PAD - 110}" y="${y + 24}" text-anchor="end" class="small" fill="${C.muted}">${fmt(Math.round(r.firstTokenMs.median))} MS TO FIRST</text>`
      body += flaps(r.tokensPerSec.median.toFixed(1), W - PAD - 14, y + 6, { align: "end", delay: 1000 + i * 80 })
      y += ROW_H
    })
    y += 18
  }
  const H = y + 22

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="LiveBenchmark board: top ${TOP_N} per category by health score, and CPU inference speed, ${esc(stamp)}">
<style>
  .fl { font: 700 16px ${MONO}; }
  .small { font: 600 11px ${MONO}; letter-spacing: 1.2px; }
  .name { font: 700 19px ${COND}; letter-spacing: 0.5px; }
  .sign { font: 900 22px ${COND}; fill: ${C.signInk}; letter-spacing: 0.5px; }
  .title { font: 900 34px ${COND}; fill: ${C.ink}; letter-spacing: 0.5px; }
  .delta { font: 700 14px ${MONO}; }
  .t { transform-box: fill-box; transform-origin: center; animation: flip .5s cubic-bezier(.3,1.4,.5,1) both; }
  .dot { animation: pulse 2.4s ease-in-out infinite; }
  @keyframes flip { from { transform: scaleY(0); } to { transform: scaleY(1); } }
  @keyframes pulse { 50% { opacity: .25; } }
  @media (prefers-reduced-motion: reduce) { .t, .dot { animation: none; } }
</style>
<rect width="${W}" height="${H}" rx="12" fill="${C.board}"/>
<rect x="${PAD}" y="22" width="40" height="40" fill="${C.sign}"/>
<text x="${PAD + 20}" y="51" text-anchor="middle" class="sign" style="font-size:24px">LB</text>
<text x="${PAD + 54}" y="54" class="title">LIVEBENCHMARK</text>
<text x="${W - PAD}" y="42" text-anchor="end" class="small" fill="${C.ink2}"><tspan class="dot" fill="${C.up}">●</tspan> UPDATED ${esc(stamp.toUpperCase())}</text>
<text x="${W - PAD}" y="60" text-anchor="end" class="small" fill="${C.muted}">RANKED BY HEALTH, NOT STARS · NEXT 00:00 UTC</text>
${body}<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${C.rule}"/>
</svg>
`
}
