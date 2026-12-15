import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/Header'
import favicon from '../../../../packages/brand/favicon.json'

export const metadata: Metadata = {
  title: { default: 'Community — RuneChronicle', template: '%s | RuneChronicle Community' },
  icons: {
    icon: [
      { url: favicon.ico, type: 'image/x-icon', sizes: '16x16 32x32 48x48 64x64' },
      { url: favicon.png, type: 'image/png', sizes: '32x32' },
      { url: favicon.svg, type: 'image/svg+xml', sizes: 'any' },
    ],
    apple: { url: favicon.apple, sizes: '180x180' },
  },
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
