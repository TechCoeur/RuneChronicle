import { readFile, writeFile, mkdir } from 'node:fs/promises'
import sharp from 'sharp'
const brand = JSON.parse(await readFile(new URL('../packages/brand/identity.json', import.meta.url)))
const p = brand.palette
const mark = (fg, bg, orbit = true) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="none" stroke-linejoin="round"><path d="${brand.mark.outline}" fill="${bg}" stroke="${fg}" stroke-width="2.5"/><path d="${brand.mark.facets}" stroke="${fg}" stroke-width="1.3"/><path d="${brand.mark.rune}" stroke="${fg}" stroke-width="2.5"/>${orbit ? `<path d="${brand.mark.orbit}" stroke="${fg}" stroke-width=".8" opacity=".5"/>` : ''}</g></svg>`
const svg = (size, inset = 9, background = p.arcaneBlack) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="${background}"/><svg x="${inset}" y="${inset}" width="${100-inset*2}" height="${100-inset*2}">${mark(p.antiqueGold, 'none')}</svg></svg>`
for (const dir of ['apps/expo/public', 'apps/web/public', 'docs/branding']) await mkdir(dir, { recursive: true })
for (const [name, fg, bg] of [['dark',p.antiqueGold,p.arcaneBlack], ['light',p.royalPurple,p.parchment], ['mono','currentColor','none']]) {
  await writeFile(`docs/branding/mark-${name}.svg`, mark(fg,bg))
}
for (const dir of ['apps/expo/public','apps/web/public']) {
  await writeFile(`${dir}/brand-mark.svg`, mark(p.antiqueGold,'none'))
  await writeFile(`${dir}/favicon.svg`,svg(64,4))
  await sharp(Buffer.from(svg(180))).png().toFile(`${dir}/apple-touch-icon.png`)
}
for (const [name,size,inset,bg] of [['icon',1024,12,p.arcaneBlack],['adaptive-icon',1024,22,'none'],['splash',1024,18,'none'],['favicon',64,4,p.arcaneBlack]]) {
  await sharp(Buffer.from(svg(size,inset,bg))).png().toFile(`apps/expo/assets/${name}.png`)
}
console.log('Generated RuneChronicle SVG marks, favicons, app icons, and splash assets.')
