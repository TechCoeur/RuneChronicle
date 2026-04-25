import { type PropsWithChildren } from 'react'
import { ScrollViewStyleReset } from 'expo-router/html'

const APP_TITLE = 'RuneChronicle - Tome of the Adventurer'

const FAVICON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7c3aed"/>
      <stop offset="100%" stop-color="#4c1d95"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#g)"/>
  <path d="M32 10 48 18 48 34 32 54 16 34 16 18Z" fill="none" stroke="#f5e7ff" stroke-width="3"/>
  <path d="M24 22h12c5 0 8 2.5 8 6.8 0 4.4-3.2 7.2-8 7.2h-6v7h-6zM30 27v5h5.2c2 0 3.1-.9 3.1-2.5 0-1.7-1.2-2.5-3.1-2.5z" fill="#f5e7ff"/>
</svg>
`

export default function RootHtml({ children }: PropsWithChildren) {
  const faviconHref = `data:image/svg+xml,${encodeURIComponent(FAVICON_SVG)}`
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <title>{APP_TITLE}</title>
        <meta name="apple-mobile-web-app-title" content={APP_TITLE} />
        <meta name="application-name" content={APP_TITLE} />
        <link rel="icon" type="image/svg+xml" href={faviconHref} />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  )
}
