import type { Metadata, Viewport } from "next"
import { Barlow_Condensed, Big_Shoulders_Display, JetBrains_Mono } from "next/font/google"
import "./globals.css"

// Signage face for the wordmark and section signs, a condensed face for row text,
// and a mono face for every number on the board.
const sign = Big_Shoulders_Display({ subsets: ["latin"], weight: ["800", "900"], variable: "--font-sign" })
const text = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-text" })
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-mono" })

export const metadata: Metadata = {
  title: "LiveBenchmark: open-source AI and dev tools, measured nightly",
  description:
    "Open-source LLM runtimes, AI agent frameworks and code editors, ranked by a nightly health score, with install and CPU inference benchmarks.",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0c0e" },
    { media: "(prefers-color-scheme: light)", color: "#e4e6ea" },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sign.variable} ${text.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
