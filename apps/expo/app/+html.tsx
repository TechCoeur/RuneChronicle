import { type PropsWithChildren } from 'react'
import { ScrollViewStyleReset } from 'expo-router/html'
import { BRAND } from '@/constants/brand'
import favicon from '../../../packages/brand/favicon.json'

export default function RootHtml({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={BRAND.description} />
        <meta name="application-name" content={BRAND.name} />
        <meta name="apple-mobile-web-app-title" content={BRAND.name} />
        <meta name="theme-color" content={BRAND.palette.arcaneBlack} />
        <link rel="icon" type="image/x-icon" sizes="16x16 32x32 48x48 64x64" href={favicon.ico} />
        <link rel="icon" type="image/png" sizes="32x32" href={favicon.png} />
        <link rel="icon" type="image/svg+xml" sizes="any" href={favicon.svg} />
        <link rel="apple-touch-icon" sizes="180x180" href={favicon.apple} />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  )
}
