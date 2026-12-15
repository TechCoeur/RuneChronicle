import { chromium, expect } from '@playwright/test'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
const faviconManifest = JSON.parse(await readFile(new URL('../packages/brand/favicon.json', import.meta.url), 'utf8'))
const origin = process.env.BRAND_PREVIEW_URL ?? 'http://localhost:4173'
const out = path.resolve('artifacts/branding')
await mkdir(out, { recursive: true })
const env = await readFile('apps/expo/.env.local', 'utf8')
const api = new URL(env.match(/^EXPO_PUBLIC_SUPABASE_URL=["']?([^\s"']+)/m)[1])
const storageKey = `sb-${api.hostname.split('.')[0]}-auth-token`
const uid = '11111111-1111-4111-8111-111111111111'
const cid = '22222222-2222-4222-8222-222222222222'
const hid = '33333333-3333-4333-8333-333333333333'
const now = new Date().toISOString()
const user = { id: uid, email: 'adventurer@example.test', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: now }
const jwt = [btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' })), btoa(JSON.stringify({ sub: uid, exp: Math.floor(Date.now()/1000) + 86400, role: 'authenticated', aud: 'authenticated' })), 'test-signature'].join('.')
const session = { access_token: jwt, refresh_token: 'test-only', token_type: 'bearer', expires_in: 86400, expires_at: Math.floor(Date.now()/1000) + 86400, user }
const profile = { id: uid, username: 'adventurer', display_name: 'Arden', avatar_url: null, theme_key: 'arcane', dark_mode: null, created_at: now, updated_at: now }
const campaign = { id: cid, name: 'The Sapphire Archive', description: 'An ancient library has awakened beneath the city. Gather your party and uncover its secrets.', image_url: null, status: 'active', created_by: uid, dungeon_master_id: uid, started_at: now, settings: {}, deleted_at: null, created_at: now, updated_at: now, dungeon_master: profile }
const character = { id: hid, campaign_id: cid, name: 'Lyra Ashwood', type: 'pc', race: 'Elf', class: 'Wizard', level: 5, player_id: uid, player: profile, stats: { str: 8, dex: 14, con: 12, int: 18, wis: 14, cha: 10 }, hp_max: 32, hp_current: 27, ac: 13, speed: 30, description: 'A seeker of lost lore.', background: 'Sage', notes: '', image_url: null, is_alive: true, is_revealed: true, skill_proficiencies: ['Arcana'], save_proficiencies: ['int','wis'], expertise: [], spell_slots: [], created_by: uid, created_at: now, updated_at: now, deleted_at: null }
const summary = []
const browser = await chromium.launch()
try {
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
    for (const dark of [true, false]) {
      const label = `${viewport.width > 900 ? 'desktop' : 'mobile'}-${dark ? 'dark' : 'light'}`
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
      let loggedIn = false
      const errors = []
      const writes = []
      await context.route('**/*', async route => {
        const req = route.request(), url = new URL(req.url())
        if (url.origin === new URL(origin).origin) return route.continue()
        if (url.hostname === api.hostname) {
          if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } })
          if (!['GET', 'HEAD'].includes(req.method())) writes.push(url.pathname)
          let data = []
          const single = req.headers().accept?.includes('vnd.pgrst.object')
          const table = url.pathname.split('/').pop()
          if (url.pathname.includes('/auth/v1/user')) data = user
          else if (url.pathname.includes('/auth/v1/otp')) data = {}
          else if (table === 'profiles') data = single ? profile : [profile]
          else if (loggedIn) {
            if (table === 'campaigns') data = single ? campaign : [campaign]
            if (table === 'characters') data = single ? character : [character]
            if (table === 'campaign_members') data = [{ id: 'member', campaign_id: cid, user_id: uid, role: 'dungeon_master', status: 'active', character_id: hid, joined_at: now, profile, character }]
          }
          return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'content-range': '0-0/1' }, body: JSON.stringify(data) })
        }
        if (req.resourceType() === 'image') return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#533675"/><text x="128" y="150" text-anchor="middle" font-size="80" fill="#D4B477">L</text></svg>' })
        return route.abort()
      })
      // Keep realtime sockets local to the fixture run as well as HTTP.
      await context.routeWebSocket(/.*/, socket => socket.close())
      await context.addInitScript(({ dark }) => {
        localStorage.setItem('runechronicle.theme.v1', JSON.stringify({ themeKey: 'arcane', isDarkMode: dark }))
      }, { dark })
      const page = await context.newPage()
      page.on('pageerror', error => errors.push(error.message))
      const snap = async name => {
        const iconUrls = await page.locator('link[rel*="icon"]').evaluateAll(links => links.map(link => link.getAttribute('href')).sort())
        expect(iconUrls, `${label}/${name}: favicon stays correct after navigation`).toEqual(Object.values(faviconManifest).sort())
        await page.evaluate(() => document.fonts.ready)
        await page.screenshot({ path: `${out}/${label}-${name}.png`, fullPage: true, animations: 'disabled' })
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
        expect(overflow, `${label}/${name}: horizontal overflow`).toBe(false)
      }
      await page.goto(`${origin}/sign-in`)
      await expect(page.getByText('Welcome, adventurer.')).toBeVisible()
      await expect(page).toHaveTitle(/RuneChronicle/)
      await snap('sign-in')
      for (const url of Object.values(faviconManifest)) {
        const response = await page.request.get(origin + url)
        expect(response.ok(), `${label}: favicon asset ${url} is available`).toBe(true)
        expect(response.headers()['content-type'], `${label}: favicon asset is an image, not the SPA fallback`).toContain('image/')
      }
      // Direct loads must carry the same root-relative icons before JavaScript runs.
      for (const route of ['/dashboard', '/campaigns', '/characters', '/tools/dice', '/profile']) {
        const response = await page.request.get(origin + route)
        const html = await response.text()
        for (const url of Object.values(faviconManifest)) expect(html, `${label}/${route}: direct-load favicon`).toContain(url)
        expect(html).not.toContain('href="/favicon.ico"')
      }
      await page.getByRole('button', { name: `Switch to ${dark ? 'light' : 'dark'} mode` }).click()
      expect(await page.evaluate(() => JSON.parse(localStorage.getItem('runechronicle.theme.v1')).isDarkMode)).toBe(!dark)
      await page.getByRole('button', { name: `Switch to ${dark ? 'dark' : 'light'} mode` }).click()
      await page.getByRole('textbox', { name: 'Email address' }).fill('adventurer@example.test')
      await page.getByRole('button', { name: 'Send Magic Link' }).click()
      await expect(page.getByText('Check your email', { exact: true })).toBeVisible()
      await snap('verify')
      loggedIn = true
      await page.evaluate(({ storageKey, session }) => {
        localStorage.setItem(storageKey, JSON.stringify(session))
        localStorage.setItem('runechronicle:onboarding-seen','1')
      }, { storageKey, session })
      await page.goto(`${origin}/campaigns`)
      await expect(page.getByText('The Sapphire Archive', { exact: true }).first()).toBeVisible()
      for (const [name, url, visible] of [
        ['dashboard', '/dashboard', 'Search anything...'],
        ['campaigns', '/campaigns', 'The Sapphire Archive'],
        ['characters', '/characters', 'Lyra Ashwood'],
        ['character-sheet', `/characters/${hid}`, 'Lyra Ashwood'],
        ['dice', '/tools/dice', 'Tap Roll to begin'],
        ['profile', '/profile', 'Edit Profile'],
      ]) {
        if (name === 'character-sheet') await page.getByRole('button', { name: 'Open character Lyra Ashwood', exact: true }).click()
        else if (name === 'dice') {
          await page.getByRole(viewport.width >= 768 ? 'link' : 'tab', { name: 'Dashboard', exact: true }).click()
          await page.getByRole('button', { name: 'Roll Dice', exact: true }).click()
        } else {
          const nav = name[0].toUpperCase() + name.slice(1)
          await page.getByRole(viewport.width >= 768 ? 'link' : 'tab', { name: nav, exact: true }).click()
        }
        if (name === 'dashboard') await expect(page.getByPlaceholder(visible)).toBeVisible()
        else await expect(page.getByText(visible, { exact: true }).last()).toBeVisible()
        await snap(name)
        console.log(`Captured ${label}/${name}`)
        if (name === 'dice') {
          await page.getByRole('button', { name: 'Roll d20', exact: true }).click()
          await expect(page.getByText(/^Total: /).last()).toBeVisible()
        }
      }
      expect(errors, label + ': runtime errors').toEqual([])
      expect(writes.filter(p => !p.endsWith('/otp')), label + ': unexpected writes').toEqual([])
      summary.push({ viewport, mode: dark ? 'dark' : 'light', screenshots: 8, runtimeErrors: errors.length, mockedRequestsOnly: true })
      await context.close()
      console.log(`Passed ${label}: authentication, six app screens, theme persistence, dice interaction, no overflow or runtime errors.`)
    }
  }
  await writeFile(`${out}/checks.json`, JSON.stringify(summary, null, 2))
} finally { await browser.close() }
