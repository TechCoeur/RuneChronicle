import { readFile, writeFile, mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import imageUtils from '@expo/image-utils'
const brand = JSON.parse(await readFile(new URL('../packages/brand/identity.json', import.meta.url)))
const p = brand.palette
const mark = (fg, bg, orbit = true) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="none" stroke-linejoin="round"><path d="${brand.mark.outline}" fill="${bg}" stroke="${fg}" stroke-width="2.5"/><path d="${brand.mark.facets}" stroke="${fg}" stroke-width="1.3"/><path d="${brand.mark.rune}" stroke="${fg}" stroke-width="2.5"/>${orbit ? `<path d="${brand.mark.orbit}" stroke="${fg}" stroke-width=".8" opacity=".5"/>` : ''}</g></svg>`
const svg = (size, inset = 9, background = p.arcaneBlack) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="${background}"/><svg x="${inset}" y="${inset}" width="${100-inset*2}" height="${100-inset*2}">${mark(p.antiqueGold, 'none')}</svg></svg>`
for (const dir of ['apps/expo/public', 'apps/web/public', 'docs/branding']) await mkdir(dir, { recursive: true })
for (const [name, fg, bg] of [['dark',p.antiqueGold,p.arcaneBlack], ['light',p.royalPurple,p.parchment], ['mono','currentColor','none']]) {
  await writeFile(`docs/branding/mark-${name}.svg`, mark(fg,bg))
}
// Use an owned ICO so Expo does not append a second, cached /favicon.ico
// declaration after the shared icon links in every exported page.
// Thicker strokes and no orbit keep the D20/R rune legible at browser-tab sizes.
const tabSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="${p.arcaneBlack}"/><g transform="translate(-10 -10) scale(1.2)" fill="none" stroke="${p.antiqueGold}" stroke-linejoin="round"><path d="${brand.mark.outline}" stroke-width="4.5"/><path d="${brand.mark.facets}" stroke-width="2"/><path d="${brand.mark.rune}" stroke-width="4.2"/></g></svg>`
const tabPng = await sharp(Buffer.from(tabSvg)).resize(256, 256).png().toBuffer()
const faviconFiles = {
  svg: { bytes: Buffer.from(tabSvg), ext: 'svg' },
  png: { bytes: await sharp(tabPng).resize(32, 32).png().toBuffer(), ext: 'png' },
  ico: { bytes: await imageUtils.generateFaviconAsync(tabPng, [16, 32, 48, 64]), ext: 'ico' },
  apple: { bytes: await sharp(Buffer.from(svg(180))).png().toBuffer(), ext: 'png' },
}
const faviconManifest = {}
for (const [key, file] of Object.entries(faviconFiles)) {
  const hash = createHash('sha256').update(file.bytes).digest('hex').slice(0, 12)
  faviconManifest[key] = `/icons/runechronicle-${key}-${hash}.${file.ext}`
}
await writeFile('packages/brand/favicon.json', JSON.stringify(faviconManifest, null, 2) + '\n')
for (const dir of ['apps/expo/public', 'apps/web/public']) {
  await mkdir(`${dir}/icons`, { recursive: true })
  await writeFile(`${dir}/brand-mark.svg`, mark(p.antiqueGold, 'none'))
  for (const [key, file] of Object.entries(faviconFiles)) {
    await writeFile(`${dir}${faviconManifest[key]}`, file.bytes)
  }
  // Compatibility aliases for clients that request conventional icon paths.
  await writeFile(`${dir}/favicon.svg`, faviconFiles.svg.bytes)
  await writeFile(`${dir}/favicon.ico`, faviconFiles.ico.bytes)
  await writeFile(`${dir}/apple-touch-icon.png`, faviconFiles.apple.bytes)
}
for (const [name,size,inset,bg] of [['icon',1024,12,p.arcaneBlack],['adaptive-icon',1024,22,'none'],['splash',1024,18,'none']]) {
  await sharp(Buffer.from(svg(size,inset,bg))).png().toFile(`apps/expo/assets/${name}.png`)
}
await sharp(tabPng).resize(64, 64).png().toFile('apps/expo/assets/favicon.png')
console.log('Generated RuneChronicle SVG marks, favicons, app icons, and splash assets.')
