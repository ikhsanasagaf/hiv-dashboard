import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright-core'

const require = createRequire(import.meta.url)
const BASE = process.env.CHECK_URL ?? 'http://127.0.0.1:4173/'
const OUT = process.env.SHOT_DIR ?? path.join(os.tmpdir(), 'hiv-shots')
const AXE = require.resolve('axe-core/axe.min.js')

const BROWSER_CANDIDATES = [
  process.env.BROWSER_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean)

const executablePath = BROWSER_CANDIDATES.find((candidate) => fs.existsSync(candidate))
if (!executablePath) {
  throw new Error('Browser tidak ditemukan. Set BROWSER_PATH ke Edge atau Chrome.')
}

fs.mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ executablePath, headless: true })
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  acceptDownloads: true,
})

const page = await context.newPage()
const consoleErrors = []
const pageErrors = []
const requestFailures = []

page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text())
})
page.on('pageerror', (error) => pageErrors.push(error.message))
page.on('requestfailed', (request) => {
  requestFailures.push(`${request.method()} ${request.url()} ${request.failure()?.errorText ?? ''}`)
})
page.on('response', (response) => {
  if (response.status() >= 400) requestFailures.push(`${response.status()} ${response.url()}`)
})

await page.goto(BASE, { waitUntil: 'domcontentloaded' })
await page.locator('h1').waitFor()
assert.match(await page.locator('h1').innerText(), /Sebaran HIV\/AIDS di Kabupaten Cilacap/)

// Skip link is the first keyboard stop.
await page.keyboard.press('Tab')
assert.equal(
  await page.evaluate(() => document.activeElement?.textContent?.trim()),
  'Lewati ke konten utama',
)
await page.keyboard.press('Enter')
assert.equal(new URL(page.url()).hash, '#konten')
await page.waitForTimeout(100)
assert.equal(await page.evaluate(() => document.activeElement?.id), 'konten')
const skipBox = await page.locator('.skip-link').evaluate((el) => el.getBoundingClientRect().bottom)
assert.ok(skipBox <= 0, `Skip link masih terlihat: ${skipBox}px`)
await page.keyboard.press('Tab')
assert.equal(
  await page.evaluate(() => document.getElementById('konten')?.contains(document.activeElement)),
  true,
)
await page.evaluate(() => document.activeElement?.blur())

// Map loads with 24 district polygons.
await page.locator('.leaflet-container').waitFor({ timeout: 20000 })
await page.waitForTimeout(1500)
const featureCount = await page.locator('.leaflet-interactive').count()
assert.ok(featureCount >= 24, `Jumlah poligon peta: ${featureCount}`)

// Every nav link reaches its section.
const nav = page.getByRole('navigation', { name: 'Navigasi utama' })
for (const [label, id] of [
  ['Peta', 'peta'],
  ['Analisis', 'analisis'],
  ['Data', 'data'],
  ['Edukasi', 'edukasi'],
]) {
  await nav.getByRole('link', { name: label, exact: true }).click()
  await page.waitForFunction(
    (target) => document.getElementById(target)?.getBoundingClientRect().top < 120,
    id,
  )
  assert.equal(new URL(page.url()).hash, `#${id}`)
}

// The wordmark returns to the top.
await page.locator('header a[href="#atas"]').click()
await page.waitForFunction(() => window.scrollY < 48)
assert.equal(new URL(page.url()).hash, '#atas')
await page.waitForTimeout(300)

await page.screenshot({ path: `${OUT}/desktop-top.png`, animations: 'disabled' })
await page.screenshot({ path: `${OUT}/desktop-full.png`, fullPage: true, animations: 'disabled' })
await page.locator('#peta').screenshot({ path: `${OUT}/desktop-map.png`, animations: 'disabled' })
await page.locator('#analisis').screenshot({ path: `${OUT}/desktop-analysis.png`, animations: 'disabled' })
await page.getByRole('link', { name: 'Data', exact: true }).first().click()
await page.waitForFunction(() => {
  const top = document.getElementById('data')?.getBoundingClientRect().top ?? -1
  return top > 60 && top < 100
})
await page.waitForTimeout(150)
assert.equal(
  await page
    .getByRole('navigation', { name: 'Navigasi utama' })
    .getByRole('link', { name: 'Data', exact: true })
    .getAttribute('aria-current'),
  'location',
)
await page.screenshot({ path: `${OUT}/desktop-data-view.png`, animations: 'disabled' })

// Year control updates the summary and the map heading.
const yearGroup = page.getByRole('group', { name: 'Tahun data' })
for (const value of [2021, 2022, 2023, 2024]) {
  await yearGroup.getByRole('button', { name: String(value), exact: true }).click()
  await page.getByRole('heading', { name: `Ringkasan ${value}` }).waitFor()
  assert.equal(
    await yearGroup
      .getByRole('button', { name: String(value), exact: true })
      .getAttribute('aria-pressed'),
    'true',
  )
}
assert.match(await page.locator('#peta').innerText(), /Kasus per kecamatan, 2024/)

// Selecting a district from the accessible list updates the detail panel.
const detail = page.locator('section[aria-labelledby="detail-title"]')
const topList = page.locator('section[aria-labelledby="top-title"]')
const topButton = topList.getByRole('button', { name: /Cilacap Selatan/ }).first()
await topButton.click()
assert.equal(await topButton.getAttribute('aria-pressed'), 'true')
assert.match(await detail.innerText(), /Cilacap Selatan/)
assert.match(await detail.innerText(), /kasus pada 2024/)
await page.locator('#peta').screenshot({ path: `${OUT}/desktop-selected.png`, animations: 'disabled' })

// Every entry in the top-five list is selectable.
for (const name of ['Cilacap Tengah', 'Cilacap Utara', 'Kroya', 'Majenang']) {
  const button = topList.getByRole('button', { name: new RegExp(name) }).first()
  await button.click()
  assert.equal(await button.getAttribute('aria-pressed'), 'true')
  assert.match(await detail.innerText(), new RegExp(name))
}

// Clicking a map polygon also opens the detail panel.
await page.locator('.leaflet-interactive').first().dispatchEvent('click')
await page.waitForTimeout(300)
const mapDetail = await detail.innerText()
assert.ok(!mapDetail.includes('Pilih kecamatan'))
assert.match(mapDetail, /kasus pada 2024/)
assert.match(mapDetail, /Peringkat/)

// Reset the map selection.
await page.getByRole('button', { name: 'Tampilkan semua' }).click()
assert.equal(await topButton.getAttribute('aria-pressed'), 'false')
assert.match(await detail.innerText(), /Pilih kecamatan/)

// Map regions are reachable and selectable by keyboard.
const firstPath = page.locator('.leaflet-interactive').first()
await firstPath.focus()
assert.equal(
  await page.evaluate(() => document.activeElement?.getAttribute('role')),
  'button',
)
await page.keyboard.press('Enter')
await page.waitForTimeout(300)
assert.ok(!(await detail.innerText()).includes('Pilih kecamatan'))
assert.match(await detail.innerText(), /kasus pada 2024/)
await page.getByRole('button', { name: 'Tampilkan semua' }).click()

// A year without a previous comparison must not break the summary.
await yearGroup.getByRole('button', { name: '2021', exact: true }).click()
await page.getByRole('heading', { name: 'Ringkasan 2021' }).waitFor()
assert.match(await page.locator('section[aria-labelledby="hero-title"]').innerText(), /Tidak ada/)
assert.match(await page.locator('#analisis').innerText(), /Belum ada tahun pembanding/)
await yearGroup.getByRole('button', { name: '2025', exact: true }).click()
await page.getByRole('heading', { name: 'Ringkasan 2025' }).waitFor()
const analysisText = await page.locator('#analisis').innerText()
assert.match(analysisText, /Total kasus 2025 naik 1,7% dibanding tahun 2024\./)
assert.ok(!analysisText.includes('Total kasus 2025 Jumlah'))

// Table search, empty state, and sort.
const search = page.locator('#cari-kecamatan')
await search.fill('Kroya')
assert.match(await page.locator('#data').innerText(), /Menampilkan\s+1\s+dari\s+24/)
await search.fill('tidak-ada-kecamatan-ini')
await page.getByText('Tidak ada kecamatan yang cocok dengan pencarian.').waitFor()
await page.getByRole('button', { name: 'Hapus pencarian' }).click()
assert.match(await page.locator('#data').innerText(), /Menampilkan\s+24\s+dari\s+24/)

const totalHeader = page
  .locator('thead th')
  .filter({ has: page.getByRole('button', { name: 'Total', exact: true }) })
assert.equal(await totalHeader.getAttribute('aria-sort'), 'descending')
await totalHeader.getByRole('button', { name: 'Total', exact: true }).click()
assert.equal(await totalHeader.getAttribute('aria-sort'), 'ascending')

// Every sortable column toggles its aria-sort state.
for (const label of [
  'Kecamatan',
  '2021',
  '2022',
  '2023',
  '2024',
  '2025',
  'Perubahan 2025',
]) {
  const header = page
    .locator('thead th')
    .filter({ has: page.getByRole('button', { name: label, exact: true }) })
  await header.getByRole('button', { name: label, exact: true }).click()
  const first = await header.getAttribute('aria-sort')
  assert.ok(first === 'ascending' || first === 'descending', `aria-sort ${label}: ${first}`)
  await header.getByRole('button', { name: label, exact: true }).click()
  const second = await header.getAttribute('aria-sort')
  assert.notEqual(first, second, `aria-sort ${label} tidak berubah`)
}

// CSV export is real and marks every row as simulation.
const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.getByRole('button', { name: 'Unduh CSV' }).click(),
])
assert.equal(download.suggestedFilename(), 'data-simulasi-hiv-cilacap.csv')
const csvPath = await download.path()
const csv = fs.readFileSync(csvPath, 'utf8')
assert.match(csv, /sumber/)
assert.match(csv, /simulasi/)
assert.equal(csv.trim().split(/\r?\n/).length, 25)
fs.writeFileSync(`${OUT}/export.csv`, csv)

// Chart tooltips respond to hover.
const bar = page.locator('#analisis .recharts-bar-rectangle').first()
await bar.hover()
await page.waitForTimeout(300)
const visibleTooltip = page.locator('.recharts-tooltip-wrapper:visible').first()
await visibleTooltip.waitFor()
assert.match(await visibleTooltip.innerText(), /kasus/)
await page.screenshot({ path: `${OUT}/desktop-chart-hover.png`, animations: 'disabled' })

// Map zoom controls respond.
await page.locator('#peta').scrollIntoViewIfNeeded()
await page.waitForTimeout(800)
await page.locator('.leaflet-control-zoom-in').click()
await page.locator('.leaflet-control-zoom-out').click()
assert.ok(await page.locator('.leaflet-container').isVisible())

// Attribution links and the footer return link are real.
assert.equal(await page.locator('footer a[target="_blank"]').count(), 2)
await page.getByRole('link', { name: 'Kembali ke atas', exact: true }).click()
await page.waitForFunction(() => window.scrollY < 48, null, { timeout: 8000 })
assert.equal(new URL(page.url()).hash, '#atas')

// Map error state and retry.
const errorPage = await context.newPage()
await errorPage.route('**/geojson/**', (route) => route.abort())
await errorPage.goto(BASE, { waitUntil: 'domcontentloaded' })
await errorPage.getByText('Peta tidak dapat dimuat').waitFor({ timeout: 15000 })
await errorPage.locator('#peta').scrollIntoViewIfNeeded()
await errorPage.waitForTimeout(400)
await errorPage.locator('#peta').screenshot({ path: `${OUT}/desktop-map-error.png`, animations: 'disabled' })
await errorPage.unroute('**/geojson/**')
await errorPage.getByRole('button', { name: 'Coba lagi' }).click()
await errorPage.locator('.leaflet-container').waitFor({ timeout: 20000 })

// Mobile layout, menu, and overflow.
const mobile = await context.newPage()
const mobileErrors = []
mobile.on('pageerror', (error) => mobileErrors.push(error.message))
await mobile.setViewportSize({ width: 375, height: 812 })
await mobile.goto(BASE, { waitUntil: 'domcontentloaded' })
await mobile.locator('.leaflet-container').waitFor({ timeout: 20000 })
await mobile.waitForTimeout(1200)
const overflow = await mobile.evaluate(
  () => document.documentElement.scrollWidth - window.innerWidth,
)
assert.ok(overflow <= 1, `Horizontal overflow: ${overflow}px`)
await mobile.screenshot({ path: `${OUT}/mobile-full.png`, fullPage: true, animations: 'disabled' })

await mobile.locator('#data').scrollIntoViewIfNeeded()
await mobile.waitForTimeout(600)
await mobile.screenshot({ path: `${OUT}/mobile-data.png`, animations: 'disabled' })
await mobile.locator('#peta').scrollIntoViewIfNeeded()
await mobile.waitForTimeout(600)

await mobile.getByRole('button', { name: 'Buka menu navigasi' }).click()
await mobile.getByRole('navigation', { name: 'Navigasi utama seluler' }).waitFor()
assert.equal(
  await mobile.getByRole('button', { name: 'Tutup menu navigasi' }).getAttribute('aria-expanded'),
  'true',
)
const menuOnTop = await mobile.evaluate(() => {
  const link = document.querySelector('nav[aria-label="Navigasi utama seluler"] a')
  if (!link) return false
  const box = link.getBoundingClientRect()
  const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
  return Boolean(hit && link.contains(hit))
})
assert.equal(menuOnTop, true, 'Menu seluler tertutup elemen lain')
await mobile.screenshot({ path: `${OUT}/mobile-menu.png`, animations: 'disabled' })
await mobile.keyboard.press('Escape')
assert.equal(
  await mobile.getByRole('button', { name: 'Buka menu navigasi' }).getAttribute('aria-expanded'),
  'false',
)

await mobile.setViewportSize({ width: 320, height: 700 })
await mobile.waitForTimeout(400)
const overflow320 = await mobile.evaluate(
  () => document.documentElement.scrollWidth - window.innerWidth,
)
assert.ok(overflow320 <= 1, `Horizontal overflow 320px: ${overflow320}px`)
await mobile.screenshot({ path: `${OUT}/mobile-320.png`, animations: 'disabled' })
await mobile.setViewportSize({ width: 375, height: 812 })
await mobile.waitForTimeout(300)

await mobile.getByRole('button', { name: 'Buka menu navigasi' }).click()
await mobile.getByRole('link', { name: 'Data', exact: true }).click()
await mobile.waitForTimeout(400)
assert.equal(new URL(mobile.url()).hash, '#data')
assert.equal(
  await mobile.getByRole('button', { name: 'Buka menu navigasi' }).getAttribute('aria-expanded'),
  'false',
)

// Axe WCAG A/AA scan.
await mobile.addScriptTag({ path: AXE })
const axeResults = await mobile.evaluate(async () => {
  const result = await window.axe.run(document, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  })
  return result.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.slice(0, 4).map((node) => node.target.join(' ')),
  }))
})

await page.addScriptTag({ path: AXE })
const desktopAxe = await page.evaluate(async () => {
  const result = await window.axe.run(document, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  })
  return result.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.slice(0, 4).map((node) => node.target.join(' ')),
  }))
})

// Reduced motion: map jumps instead of animating, controls still work.
const reduceContext = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  reducedMotion: 'reduce',
})
const reducePage = await reduceContext.newPage()
const reduceErrors = []
reducePage.on('pageerror', (error) => reduceErrors.push(error.message))
await reducePage.goto(BASE, { waitUntil: 'domcontentloaded' })
await reducePage.locator('.leaflet-container').waitFor({ timeout: 20000 })
await reducePage
  .locator('section[aria-labelledby="top-title"]')
  .getByRole('button', { name: /Cilacap Tengah/ })
  .first()
  .click()
await reducePage.waitForTimeout(200)
assert.match(
  await reducePage.locator('section[aria-labelledby="detail-title"]').innerText(),
  /Cilacap Tengah/,
)
await reduceContext.close()

await browser.close()

console.log(
  JSON.stringify(
    {
      featureCount,
      consoleErrors,
      pageErrors,
      requestFailures,
      mobileErrors,
      reduceErrors,
      overflow,
      overflow320,
      axeResults,
      desktopAxe,
    },
    null,
    2,
  ),
)
