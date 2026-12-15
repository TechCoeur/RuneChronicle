import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../', import.meta.url))
const manifest = JSON.parse(await readFile(path.join(root, 'packages/brand/favicon.json'), 'utf8'))
const expected = Object.values(manifest)
for (const dir of ['apps/expo/public', 'apps/web/public', 'apps/expo/dist']) {
  for (const url of expected) {
    assert(url.startsWith('/icons/runechronicle-'), `Icon must have a root-relative, versioned URL: ${url}`)
    const bytes = await readFile(path.join(root, dir, url))
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12)
    assert(url.includes(hash), `${dir}/${url}: URL must change when icon contents change`)
  }
  assert((await readFile(path.join(root, dir, 'favicon.ico'))).equals(await readFile(path.join(root, dir, manifest.ico))), `${dir}: default ICO must use the actual logo`)
}

// Inspect every actual ICO frame, including the 16px browser-tab fallback.
// This catches the original flat-color ICO even when SVG declarations exist.
const ico = await readFile(path.join(root, 'apps/expo/dist', manifest.ico))
assert.equal(ico.readUInt16LE(2), 1, 'Valid ICO type')
const sizes = []
for (let i = 0; i < ico.readUInt16LE(4); i++) {
  const entry = 6 + i * 16
  const width = ico[entry] || 256, height = ico[entry + 1] || 256
  const length = ico.readUInt32LE(entry + 8), offset = ico.readUInt32LE(entry + 12)
  assert(offset + length <= ico.length, 'ICO frame fits inside the file')
  const frame = ico.subarray(offset, offset + length)
  let pixels
  if (frame.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    pixels = await sharp(frame).ensureAlpha().raw().toBuffer()
  } else {
    assert.equal(frame.readUInt32LE(0), 40, 'Supported ICO bitmap header')
    assert.equal(frame.readUInt16LE(14), 32, 'ICO uses 32-bit color')
    pixels = Buffer.alloc(width * height * 4)
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const source = 40 + ((height - y - 1) * width + x) * 4, target = (y * width + x) * 4
      pixels[target] = frame[source + 2]; pixels[target + 1] = frame[source + 1]
      pixels[target + 2] = frame[source]; pixels[target + 3] = frame[source + 3]
    }
  }
  let goldPixels = 0
  for (let j = 0; j < pixels.length; j += 4) {
    const [r, g, b, a] = pixels.subarray(j, j + 4)
    if (a > 128 && r > 140 && g > 100 && r > g && g > b) goldPixels++
  }
  assert(goldPixels >= width, `${width}px ICO frame must contain the gold D20 artwork, not a flat box`)
  sizes.push(width)
}
assert.deepEqual(sizes, [16, 32, 48, 64])

async function htmlFiles(dir) {
  const files = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...await htmlFiles(file))
    else if (entry.name.endsWith('.html')) files.push(file)
  }
  return files
}
const pages = await htmlFiles(path.join(root, 'apps/expo/dist'))
assert(pages.length > 5, 'Verify real exported app routes')
for (const page of pages) {
  const html = await readFile(page, 'utf8')
  const tags = (html.match(/<link\b[^>]*>/gi) ?? []).filter(tag => /\brel="[^"]*icon[^"]*"/.test(tag))
  const urls = tags.map(tag => tag.match(/\bhref="([^"]+)"/)?.[1]).sort()
  assert.deepEqual(urls, [...expected].sort(), `${path.relative(root, page)}: exactly the shared, versioned favicon declarations`)
}
console.log(`Passed favicon checks: ${pages.length} exported pages, shared assets in both apps, and visible D20 artwork in all ICO sizes (${sizes.join(', ')}px).`)
