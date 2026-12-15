import { chromium, expect } from '@playwright/test'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
const faviconManifest = JSON.parse(
  await readFile(
    new URL('../packages/brand/favicon.json', import.meta.url),
    'utf8',
  ),
)
const origin = process.env.BRAND_PREVIEW_URL ?? 'http://localhost:4173'
const out = path.resolve(
  process.env.BRAND_SCREENSHOT_DIR ?? 'artifacts/branding',
)
await mkdir(out, { recursive: true })
const env = await readFile('apps/expo/.env.local', 'utf8')
const api = new URL(env.match(/^EXPO_PUBLIC_SUPABASE_URL=["']?([^\s"']+)/m)[1])
const storageKey = `sb-${api.hostname.split('.')[0]}-auth-token`
const uid = '11111111-1111-4111-8111-111111111111'
const cid = '22222222-2222-4222-8222-222222222222'
const hid = '33333333-3333-4333-8333-333333333333'
const now = new Date().toISOString()
const user = {
  id: uid,
  email: 'adventurer@example.test',
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: now,
}
const jwt = [
  btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' })),
  btoa(
    JSON.stringify({
      sub: uid,
      exp: Math.floor(Date.now() / 1000) + 86400,
      role: 'authenticated',
      aud: 'authenticated',
    }),
  ),
  'test-signature',
].join('.')
const session = {
  access_token: jwt,
  refresh_token: 'test-only',
  token_type: 'bearer',
  expires_in: 86400,
  expires_at: Math.floor(Date.now() / 1000) + 86400,
  user,
}
const profile = {
  id: uid,
  username: 'adventurer',
  display_name: 'Arden',
  avatar_url: null,
  theme_key: 'arcane',
  dark_mode: null,
  created_at: now,
  updated_at: now,
}
const campaign = {
  id: cid,
  name: 'The Sapphire Archive',
  description:
    'An ancient library has awakened beneath the city. Gather your party and uncover its secrets.',
  image_url: null,
  status: 'active',
  created_by: uid,
  dungeon_master_id: uid,
  started_at: now,
  settings: {},
  deleted_at: null,
  created_at: now,
  updated_at: now,
  dungeon_master: profile,
}
const character = {
  id: hid,
  campaign_id: cid,
  name: 'Lyra Ashwood',
  type: 'pc',
  race: 'Elf',
  class: 'Wizard',
  level: 5,
  player_id: uid,
  player: profile,
  stats: { str: 8, dex: 14, con: 12, int: 18, wis: 14, cha: 10 },
  hp_max: 32,
  hp_current: 27,
  ac: 13,
  speed: 30,
  description: 'A seeker of lost lore.',
  background: 'Sage',
  notes: '',
  image_url: null,
  is_alive: true,
  is_revealed: true,
  skill_proficiencies: ['Arcana'],
  save_proficiencies: ['int', 'wis'],
  expertise: [],
  spell_slots: [],
  created_by: uid,
  created_at: now,
  updated_at: now,
  deleted_at: null,
}
const workspaceChecks = process.env.WORKSPACE_CHECKS === '1'
const secondCampaign = {
  ...campaign,
  id: '44444444-4444-4444-8444-444444444444',
  name: 'Ember Coast',
  status: 'draft',
}
const extraCharacters = [
  {
    ...character,
    id: '55555555-5555-4555-8555-555555555555',
    name: 'Eryn Gale',
    type: 'npc',
    class: 'Ranger',
    level: 3,
  },
  {
    ...character,
    id: '66666666-6666-4666-8666-666666666666',
    name: 'Rowan Vale',
    created_by: 'another-player',
  },
  {
    ...character,
    id: '77777777-7777-4777-8777-777777777777',
    name: 'Old Oak',
    is_alive: false,
  },
]
const journal = [
  {
    id: '88888888-8888-4888-8888-888888888888',
    campaign_id: cid,
    title: 'The Silver Key',
    content: 'A key recovered from the old archive.',
    tags: ['quest'],
    is_shared: true,
    created_by: uid,
    created_at: now,
    updated_at: now,
  },
  {
    id: '99999999-9999-4999-8999-999999999999',
    campaign_id: secondCampaign.id,
    title: 'Warm Ember Inn',
    content: 'A place to rest on the coast.',
    tags: ['location'],
    is_shared: false,
    created_by: uid,
    created_at: now,
    updated_at: now,
  },
]
const plannedSession = {
  id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  campaign_id: cid,
  title: 'Beneath the Archive',
  status: 'planned',
  scheduled_at: new Date(Date.now() + 86400000).toISOString(),
  played_at: null,
  summary: null,
  created_by: uid,
  created_at: now,
  updated_at: now,
}
const summary = []
const browser = await chromium.launch()
try {
  for (const viewport of workspaceChecks
    ? [
        { width: 1440, height: 1000 },
        { width: 1024, height: 900 },
        { width: 768, height: 1024 },
        { width: 390, height: 844 },
        { width: 320, height: 740 },
      ]
    : [
        { width: 1440, height: 1000 },
        { width: 390, height: 844 },
      ]) {
    if (
      process.env.WORKSPACE_WIDTH &&
      viewport.width !== Number(process.env.WORKSPACE_WIDTH)
    )
      continue
    for (const dark of [true, false]) {
      const label = `${workspaceChecks ? viewport.width : viewport.width > 900 ? 'desktop' : 'mobile'}-${dark ? 'dark' : 'light'}`
      const context = await browser.newContext({
        viewport,
        reducedMotion: 'reduce',
      })
      let loggedIn = false
      let empty = false,
        created = null,
        failCreate = true
      const creations = []
      const errors = []
      const writes = []
      await context.route('**/*', async (route) => {
        const req = route.request(),
          url = new URL(req.url())
        if (url.origin === new URL(origin).origin) return route.continue()
        if (url.hostname === api.hostname) {
          if (req.method() === 'OPTIONS')
            return route.fulfill({
              status: 200,
              headers: {
                'access-control-allow-origin': '*',
                'access-control-allow-headers': '*',
                'access-control-allow-methods': '*',
              },
            })
          if (!['GET', 'HEAD'].includes(req.method()))
            writes.push({
              path: url.pathname,
              method: req.method(),
              body: req.postDataJSON(),
            })
          let data = []
          const single = req.headers().accept?.includes('vnd.pgrst.object')
          const table = url.pathname.split('/').pop()
          if (url.pathname.includes('/auth/v1/user')) data = user
          else if (url.pathname.includes('/auth/v1/otp')) data = {}
          else if (table === 'profiles') data = single ? profile : [profile]
          else if (loggedIn) {
            if (table === 'campaigns') {
              if (workspaceChecks && req.method() === 'POST') {
                creations.push(req.postDataJSON())
                if (failCreate) {
                  failCreate = false
                  return route.fulfill({
                    status: 500,
                    contentType: 'application/json',
                    headers: { 'access-control-allow-origin': '*' },
                    body: JSON.stringify({
                      message: 'Fixture: please retry campaign creation.',
                    }),
                  })
                }
                created = {
                  ...campaign,
                  ...req.postDataJSON(),
                  id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
                  status: 'draft',
                }
                data = created
              } else {
                const records = empty
                  ? []
                  : workspaceChecks
                    ? [campaign, secondCampaign, ...(created ? [created] : [])]
                    : [campaign]
                data = single
                  ? (records.find(
                      (item) => url.searchParams.get('id') === `eq.${item.id}`,
                    ) ?? campaign)
                  : records
              }
            }
            if (table === 'characters')
              data = single
                ? character
                : empty
                  ? []
                  : workspaceChecks
                    ? [character, ...extraCharacters]
                    : [character]
            if (table === 'campaign_notes' || table === 'notes')
              data =
                workspaceChecks && !empty
                  ? journal.filter(
                      (item) =>
                        url.searchParams.get('campaign_id') ===
                        `eq.${item.campaign_id}`,
                    )
                  : []
            if (table === 'sessions')
              data =
                workspaceChecks &&
                !empty &&
                url.searchParams.get('campaign_id') === `eq.${cid}`
                  ? [plannedSession]
                  : []
            if (table === 'campaign_members')
              data = [
                {
                  id: 'member',
                  campaign_id: cid,
                  user_id: uid,
                  role: 'dungeon_master',
                  status: 'active',
                  character_id: hid,
                  joined_at: now,
                  profile,
                  character,
                },
              ]
          }
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            headers: {
              'access-control-allow-origin': '*',
              'content-range': '0-0/1',
            },
            body: JSON.stringify(data),
          })
        }
        if (req.resourceType() === 'image')
          return route.fulfill({
            contentType: 'image/svg+xml',
            body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#533675"/><text x="128" y="150" text-anchor="middle" font-size="80" fill="#D4B477">L</text></svg>',
          })
        return route.abort()
      })
      // Keep realtime sockets local to the fixture run as well as HTTP.
      await context.routeWebSocket(/.*/, (socket) => socket.close())
      await context.addInitScript(
        ({ dark }) => {
          localStorage.setItem(
            'runechronicle.theme.v1',
            JSON.stringify({ themeKey: 'arcane', isDarkMode: dark }),
          )
        },
        { dark },
      )
      const page = await context.newPage()
      page.on('pageerror', (error) => errors.push(error.message))
      const snap = async (name) => {
        const iconUrls = await page
          .locator('link[rel*="icon"]')
          .evaluateAll((links) =>
            links.map((link) => link.getAttribute('href')).sort(),
          )
        expect(
          iconUrls,
          `${label}/${name}: favicon stays correct after navigation`,
        ).toEqual(Object.values(faviconManifest).sort())
        await page.evaluate(() => document.fonts.ready)
        await page.screenshot({
          path: `${out}/${label}-${name}.png`,
          fullPage: true,
          animations: 'disabled',
        })
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
        expect(overflow, `${label}/${name}: horizontal overflow`).toBe(false)
      }
      await page.goto(`${origin}/sign-in`)
      await expect(page.getByText('Welcome, adventurer.')).toBeVisible()
      await expect(page).toHaveTitle(/RuneChronicle/)
      await snap('sign-in')
      for (const url of Object.values(faviconManifest)) {
        const response = await page.request.get(origin + url)
        expect(
          response.ok(),
          `${label}: favicon asset ${url} is available`,
        ).toBe(true)
        expect(
          response.headers()['content-type'],
          `${label}: favicon asset is an image, not the SPA fallback`,
        ).toContain('image/')
      }
      // Direct loads must carry the same root-relative icons before JavaScript runs.
      for (const route of [
        '/dashboard',
        '/campaigns',
        '/characters',
        '/tools/dice',
        '/profile',
      ]) {
        const response = await page.request.get(origin + route)
        const html = await response.text()
        for (const url of Object.values(faviconManifest))
          expect(html, `${label}/${route}: direct-load favicon`).toContain(url)
        expect(html).not.toContain('href="/favicon.ico"')
      }
      await page
        .getByRole('button', {
          name: `Switch to ${dark ? 'light' : 'dark'} mode`,
        })
        .click()
      expect(
        await page.evaluate(
          () =>
            JSON.parse(localStorage.getItem('runechronicle.theme.v1'))
              .isDarkMode,
        ),
      ).toBe(!dark)
      await page
        .getByRole('button', {
          name: `Switch to ${dark ? 'dark' : 'light'} mode`,
        })
        .click()
      await page
        .getByRole('textbox', { name: 'Email address' })
        .fill('adventurer@example.test')
      await page.getByRole('button', { name: 'Send Magic Link' }).click()
      await expect(
        page.getByText('Check your email', { exact: true }),
      ).toBeVisible()
      await snap('verify')
      loggedIn = true
      await page.evaluate(
        ({ storageKey, session }) => {
          localStorage.setItem(storageKey, JSON.stringify(session))
          localStorage.setItem('runechronicle:onboarding-seen', '1')
        },
        { storageKey, session },
      )
      await page.goto(`${origin}/campaigns`)
      await expect(
        page.getByText('The Sapphire Archive', { exact: true }).first(),
      ).toBeVisible()
      for (const [name, url, visible] of [
        ['dashboard', '/dashboard', 'Search anything...'],
        ['campaigns', '/campaigns', 'The Sapphire Archive'],
        ['characters', '/characters', 'Lyra Ashwood'],
        ['character-sheet', `/characters/${hid}`, 'Lyra Ashwood'],
        ['dice', '/tools/dice', 'Tap Roll to begin'],
        ['profile', '/profile', 'Edit Profile'],
      ]) {
        if (name === 'character-sheet')
          await page
            .getByRole('button', {
              name: 'Open character Lyra Ashwood',
              exact: true,
            })
            .click()
        else if (name === 'dice') {
          await page
            .getByRole(viewport.width >= 900 ? 'link' : 'tab', {
              name: 'Dashboard',
              exact: true,
            })
            .click()
          await page
            .getByRole('button', { name: 'Roll Dice', exact: true })
            .click()
        } else if (name === 'profile' && viewport.width < 900) {
          await page
            .getByRole('button', { name: 'Open profile', exact: true })
            .click()
        } else {
          const nav = name[0].toUpperCase() + name.slice(1)
          await page
            .getByRole(viewport.width >= 900 ? 'link' : 'tab', {
              name: nav,
              exact: true,
            })
            .click()
        }
        if (name === 'dashboard')
          await expect(page.getByPlaceholder(visible)).toBeVisible()
        else
          await expect(
            page.getByText(visible, { exact: true }).last(),
          ).toBeVisible()
        await snap(name)
        console.log(`Captured ${label}/${name}`)
        if (name === 'dice') {
          await page
            .getByRole('button', { name: 'Roll d20', exact: true })
            .click()
          await expect(page.getByText(/^Total: /).last()).toBeVisible()
        }
        if (workspaceChecks && name === 'dashboard') {
          await expect(
            page.getByText(plannedSession.title, { exact: true }).first(),
          ).toBeVisible()
          await page.getByRole('button', { name: 'Roll', exact: true }).click()
          await expect(page.getByText(/^Total: /).last()).toBeVisible()
          await snap('dashboard-lower')
          await page
            .getByRole('button', { name: 'Increase quick roll modifier' })
            .click()
          await expect(
            page.getByText('Ready when you are.', { exact: true }),
          ).toBeVisible()
          await page.getByPlaceholder('Search anything...').fill('lyra')
          await page
            .getByRole('button', {
              name: 'Open character Lyra Ashwood',
              exact: true,
            })
            .click()
          await expect(page).toHaveURL(new RegExp(`/characters/${hid}/?$`))
        }
        if (workspaceChecks && name === 'campaigns') {
          await page.getByRole('tab', { name: 'Paused', exact: true }).click()
          await expect(
            page.getByText('No matching campaigns', { exact: true }),
          ).toBeVisible()
          await page
            .getByRole('button', { name: 'Clear filters', exact: true })
            .click()
          await page.getByPlaceholder('Search campaigns...').fill('sApPhIrE')
          await expect(
            page.getByRole('button', {
              name: 'Open campaign The Sapphire Archive',
              exact: true,
            }),
          ).toBeVisible()
          await expect(
            page.getByRole('button', {
              name: 'Open campaign Ember Coast',
              exact: true,
            }),
          ).toHaveCount(0)
          await page
            .getByRole('button', { name: 'Clear search', exact: true })
            .click()
          await page
            .getByRole('button', {
              name: 'Sort: Recently updated',
              exact: true,
            })
            .click()
          await page
            .getByRole('radio', { name: 'Name A–Z', exact: true })
            .click()
          await page
            .getByRole('button', {
              name: 'Open campaign The Sapphire Archive',
              exact: true,
            })
            .click()
          await expect(page).toHaveURL(new RegExp(`/campaigns/${cid}/?$`))
          await snap('campaign-detail')
          // On mobile, selecting the active tab returns to its library.
          if (viewport.width < 900) {
            await page
              .getByRole('tab', { name: 'Campaigns', exact: true })
              .click()
            await expect(page).toHaveURL(/\/campaigns\/?$/)
          }
        }
        if (workspaceChecks && name === 'characters') {
          await page.getByRole('tab', { name: 'Archived', exact: true }).click()
          await expect(
            page.getByRole('button', {
              name: 'Open character Old Oak',
              exact: true,
            }),
          ).toBeVisible()
          await expect(
            page.getByRole('button', {
              name: 'Open character Lyra Ashwood',
              exact: true,
            }),
          ).toHaveCount(0)
          await page
            .getByRole('tab', { name: 'Shared With Me', exact: true })
            .click()
          await expect(
            page.getByRole('button', {
              name: 'Open character Rowan Vale',
              exact: true,
            }),
          ).toBeVisible()
          await page
            .getByRole('tab', { name: 'My Characters', exact: true })
            .click()
          await page
            .getByRole('button', { name: 'All types', exact: true })
            .click()
          await page
            .getByRole('radio', { name: 'Non-player characters', exact: true })
            .click()
          await expect(
            page.getByRole('button', {
              name: 'Open character Eryn Gale',
              exact: true,
            }),
          ).toBeVisible()
          await expect(
            page.getByRole('button', {
              name: 'Open character Lyra Ashwood',
              exact: true,
            }),
          ).toHaveCount(0)
          await page
            .getByPlaceholder('Search my characters...')
            .fill('no such hero')
          await expect(
            page.getByText('No matching characters', { exact: true }),
          ).toBeVisible()
          await page
            .getByRole('button', { name: 'Clear filters', exact: true })
            .click()
          await page
            .getByRole('button', {
              name: 'Sort: Recently updated',
              exact: true,
            })
            .click()
          await page
            .getByRole('radio', { name: 'Highest level', exact: true })
            .click()
        }
      }
      if (workspaceChecks) {
        const nav = async (name) =>
          page
            .getByRole(viewport.width >= 900 ? 'link' : 'tab', {
              name,
              exact: true,
            })
            .click()
        await nav('Notes')
        await expect(
          page.getByRole('button', {
            name: 'Open note The Silver Key',
            exact: true,
          }),
        ).toBeVisible()
        await snap('notes')
        await page
          .getByRole('button', {
            name: `Campaign: ${campaign.name}`,
            exact: true,
          })
          .click()
        await page
          .getByRole('radio', { name: secondCampaign.name, exact: true })
          .click()
        await expect(
          page.getByRole('button', {
            name: 'Open note Warm Ember Inn',
            exact: true,
          }),
        ).toBeVisible()
        await expect(
          page.getByRole('button', {
            name: 'Open note The Silver Key',
            exact: true,
          }),
        ).toHaveCount(0)
        await page.getByPlaceholder('Search notes...').fill('missing')
        await expect(
          page.getByText('No matching notes', { exact: true }),
        ).toBeVisible()
        await page
          .getByRole('button', { name: 'Clear filters', exact: true })
          .click()
        await page.getByRole('tab', { name: '#location', exact: true }).click()
        await page
          .getByRole('button', { name: 'New Note', exact: true })
          .click()
        await expect(page).toHaveURL(
          new RegExp(`/campaigns/${secondCampaign.id}/notes/new/?$`),
        )
        if (viewport.width < 900) await nav('Tools')
        else await page.goto(`${origin}/tools`)
        await expect(page).toHaveURL(/\/tools\/?$/)
        await expect(
          page.getByText('Tools of the trade', { exact: true }),
        ).toBeVisible()
        await snap('tools')
        await page
          .getByRole('button', { name: 'Dice Roller', exact: true })
          .click()
        await expect(page).toHaveURL(/\/tools\/dice\/?$/)
        if (viewport.width < 900) await nav('Tools')
        else
          await page
            .getByRole('button', { name: 'All tools', exact: true })
            .click()
        await expect(page).toHaveURL(/\/tools\/?$/)
        await expect(
          page.getByText('Tools of the trade', { exact: true }),
        ).toBeVisible()
        await page
          .getByRole('button', { name: 'Combat Tracker', exact: true })
          .click()
        await expect(
          page.getByText('Choose your battlefield', { exact: true }),
        ).toBeVisible()
        await snap('combat')
        await page
          .getByRole('button', {
            name: 'Open encounters for The Sapphire Archive',
            exact: true,
          })
          .click()
        await expect(page).toHaveURL(new RegExp(`/campaigns/${cid}/combat/?$`))
        await nav('Campaigns')
        await page
          .getByRole('button', { name: 'New Campaign', exact: true })
          .last()
          .click()
        await expect(
          page.getByRole('button', { name: 'Create Campaign', exact: true }),
        ).toBeDisabled()
        await page
          .getByRole('textbox', { name: 'Campaign name', exact: true })
          .fill('   The Moonlit Road   ')
        await page
          .getByRole('textbox', { name: 'Campaign description', exact: true })
          .fill('A new beginning.')
        await snap('new-campaign')
        await page
          .getByRole('button', { name: 'Create Campaign', exact: true })
          .click()
        await expect(page.getByRole('alert')).toContainText('please retry')
        await page
          .getByRole('button', { name: 'Create Campaign', exact: true })
          .click()
        await expect(page).toHaveURL(
          /\/campaigns\/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb$/,
        )
        expect(creations).toHaveLength(2)
        for (const input of creations) {
          expect(input).toMatchObject({
            name: 'The Moonlit Road',
            description: 'A new beginning.',
            created_by: uid,
            dungeon_master_id: uid,
            settings: { join_mode: 'private' },
          })
        }
        expect(
          writes.filter(
            (write) =>
              write.path.endsWith('campaign_members') &&
              write.method === 'POST',
          ),
        ).toHaveLength(1)
        empty = true
        await page.goto(`${origin}/campaigns`)
        await expect(
          page.getByText('Every legend starts somewhere', { exact: true }),
        ).toBeVisible()
        await snap('empty-campaigns')
        await nav('Characters')
        await expect(
          page.getByText('Who will you become?', { exact: true }),
        ).toBeVisible()
        await snap('empty-characters')
        await nav('Dashboard')
        await expect(
          page.getByText('A world waiting to be written.', { exact: true }),
        ).toBeVisible()
        await snap('empty-dashboard')
        expect(
          writes.filter(
            (write) =>
              ![
                '/auth/v1/otp',
                '/rest/v1/campaigns',
                '/rest/v1/campaign_members',
              ].includes(write.path),
          ),
          label + ': unexpected writes',
        ).toEqual([])
      }
      expect(errors, label + ': runtime errors').toEqual([])
      if (!workspaceChecks)
        expect(
          writes.filter((write) => !write.path.endsWith('/otp')),
          label + ': unexpected writes',
        ).toEqual([])
      summary.push({
        viewport,
        mode: dark ? 'dark' : 'light',
        screenshots: workspaceChecks ? 17 : 8,
        runtimeErrors: errors.length,
        mockedRequestsOnly: true,
      })
      await context.close()
      console.log(
        `Passed ${label}: ${workspaceChecks ? 'workspace navigation, filters, journal switching, creation/retry, empty states, ' : ''}authentication, theme persistence, dice interaction, no overflow or runtime errors.`,
      )
    }
  }
  await writeFile(`${out}/checks.json`, JSON.stringify(summary, null, 2))
} finally {
  await browser.close()
}
