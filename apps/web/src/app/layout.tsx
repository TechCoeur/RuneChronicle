import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/Header'
import { TechCoeurEndorsement } from '@/components/TechCoeurEndorsement'

export const metadata: Metadata = {
  title: { default: 'Community — RuneChronicle', template: '%s | RuneChronicle Community' },
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  description: 'The RuneChronicle player community — discuss the game, share ideas, and report issues.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
          {children}
        </main>
        <footer className="border-t border-rune-border flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-4 text-muted text-sm">
          <span>RuneChronicle Community</span>
          <TechCoeurEndorsement />
          <span>Roll the dice. Write your legend.</span>
        </footer>
      </body>
    </html>
  )
}
