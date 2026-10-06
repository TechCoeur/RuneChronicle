import { test, expect } from '@playwright/test'

test.describe('Forum home page', () => {
  test('renders the page title and nav', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/RuneChronicle/)
    await expect(page.getByRole('heading', { name: /community forum/i })).toBeVisible()
  })

  test('shows the migration prompt when forum tables are missing', async ({ page }) => {
    await page.goto('/')

    // If the DB hasn't been migrated, the yellow warning card should appear.
    // This is a soft assertion — it only fires when categories are empty.
    const categoryList = page.locator('[data-testid="category-list"]')
    const migrationWarning = page.getByText(/migration required/i)

    const hasCategoryList = await categoryList.count()
    if (!hasCategoryList) {
      await expect(migrationWarning).toBeVisible()
    }
  })
})

test.describe('Search page', () => {
  test('renders the search form', async ({ page }) => {
    await page.goto('/search')

    await expect(page.getByRole('heading', { name: /search/i })).toBeVisible()
    await expect(page.getByPlaceholder(/search threads/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /search/i })).toBeVisible()
  })

  test('performs a search and shows results or empty state', async ({ page }) => {
    await page.goto('/search')

    await page.getByPlaceholder(/search threads/i).fill('adventure')
    await page.getByRole('button', { name: /search/i }).click()

    // URL should reflect the query
    await expect(page).toHaveURL(/q=adventure/)

    // Either results or an empty state message should be present
    const results = page.locator('article, [data-testid="search-result"]')
    const empty = page.getByText(/no threads found|no results/i)

    const hasResults = await results.count()
    if (!hasResults) {
      await expect(empty).toBeVisible()
    }
  })

  test('does not search for queries shorter than 2 characters', async ({ page }) => {
    await page.goto('/search?q=a')

    // Shouldn't show results or loading for a 1-char query
    const results = page.locator('article, [data-testid="search-result"]')
    expect(await results.count()).toBe(0)
  })
})

test.describe('Auth pages', () => {
  test('login page is reachable', async ({ page }) => {
    await page.goto('/auth/sign-in')
    // Accept either a login form or a redirect to home (if already signed in)
    const isLogin = page.getByRole('heading', { name: /welcome back/i })
    const isHome = page.getByRole('heading', { name: /community forum/i })

    await expect(isLogin.or(isHome)).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Navigation', () => {
  test('header renders the site logo/brand', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('header')).toBeVisible()
  })

  test('footer is present', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('footer')).toContainText(/RuneChronicle/i)
  })
})
