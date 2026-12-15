import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/Header'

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
        <footer className="border-t border-rune-border text-center py-6 text-muted text-sm">
          RuneChronicle Community · by TechCoeur · Roll the dice. Write your legend.
        </footer>
      </body>
    </html>
  )
}
