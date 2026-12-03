import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'LiveBenchmark: AI and developer tools by GitHub stars',
  description: 'Open-source LLM runtimes, AI agent frameworks and code editors, ranked by GitHub stars and refreshed daily.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
