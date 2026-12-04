// Redraws docs/board.svg and README.md from the saved data, without calling any API.
// Run with: node scripts/render.mjs   (the updater and the bench workflow both call renderAll)
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { pathToFileURL } from "node:url"
import { renderReadme } from "./readme.mjs"
import { renderBoardSvg } from "./board-svg.mjs"

const file = (p) => new URL(`../${p}`, import.meta.url)

export async function readJson(url, fallback) {
  try {
    return JSON.parse(await readFile(url, "utf8"))
  } catch {
    return fallback
  }
}

export async function renderAll() {
  const data = await readJson(file("data/leaderboard.json"), null)
  if (!data) throw new Error("data/leaderboard.json is missing or invalid")
  const bench = await readJson(file("data/bench.json"), null)
  await mkdir(file("docs/"), { recursive: true })
  await writeFile(file("docs/board.svg"), renderBoardSvg(data, bench))
  await writeFile(file("README.md"), renderReadme(data, bench))
  console.log("wrote docs/board.svg and README.md")
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  renderAll().catch((err) => {
    console.error(`render failed: ${err.message}`)
    process.exit(1)
  })
}
