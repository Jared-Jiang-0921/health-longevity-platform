import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { MODULE_VISUAL_ASSETS, resolveVisualSources } from '../data/visualAssets.js'
import { publicImagePath, versionPublicImage } from './publicImageUrl.js'
import { collectPublicImageVersions, rewritePublicImageUrls, shortContentHash } from '../../scripts/lib/publicImageVersions.mjs'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

test('content hash changes when image bytes change and stays stable for the same bytes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'imgver-'))
  const images = path.join(dir, 'images', 'visual')
  fs.mkdirSync(images, { recursive: true })
  const file = path.join(images, 'cover.webp')
  const firstBytes = Buffer.from([1, 2, 3, 4])
  const secondBytes = Buffer.from([1, 2, 3, 5])
  fs.writeFileSync(file, firstBytes)
  const first = collectPublicImageVersions(path.join(dir, 'images'))
  fs.writeFileSync(file, secondBytes)
  const second = collectPublicImageVersions(path.join(dir, 'images'))
  assert.equal(first['/images/visual/cover.webp'], shortContentHash(firstBytes))
  assert.equal(second['/images/visual/cover.webp'], shortContentHash(secondBytes))
  assert.notEqual(first['/images/visual/cover.webp'], second['/images/visual/cover.webp'])
  assert.equal(shortContentHash(firstBytes), shortContentHash(Buffer.from(firstBytes)))
})

test('version query is appended once and unknown paths stay untouched', () => {
  const versions = { '/images/visual/hero-cockpit.webp': 'abc12345' }
  assert.equal(publicImagePath('https://www.healthlongevity.cn/images/visual/hero-cockpit.webp'), '/images/visual/hero-cockpit.webp')
  assert.equal(
    versionPublicImage('/images/visual/hero-cockpit.webp', versions),
    '/images/visual/hero-cockpit.webp?v=abc12345',
  )
  assert.equal(
    versionPublicImage('/images/visual/hero-cockpit.webp?v=abc12345', versions),
    '/images/visual/hero-cockpit.webp?v=abc12345',
  )
  assert.equal(versionPublicImage('/images/missing.png', versions), '/images/missing.png')
  assert.equal(versionPublicImage('https://cdn.example/hero', versions), 'https://cdn.example/hero')
  const html = '<link rel="preload" href="/images/visual/hero-cockpit.webp" />'
  const once = rewritePublicImageUrls(html, versions)
  assert.equal(once, '<link rel="preload" href="/images/visual/hero-cockpit.webp?v=abc12345" />')
  assert.equal(rewritePublicImageUrls(once, versions), once)
  assert.equal(
    rewritePublicImageUrls('https://www.healthlongevity.cn/images/visual/hero-cockpit.webp', versions),
    'https://www.healthlongevity.cn/images/visual/hero-cockpit.webp?v=abc12345',
  )
})

test('shipped visual files get distinct png and webp versions', () => {
  const versions = collectPublicImageVersions(path.join(rootDir, 'public/images'))
  for (const asset of Object.values(MODULE_VISUAL_ASSETS)) {
    const png = asset.localPath
    const webp = png.replace(/\.png$/i, '.webp')
    assert.match(versions[png], /^[0-9a-f]{8}$/)
    assert.match(versions[webp], /^[0-9a-f]{8}$/)
    assert.notEqual(versions[png], versions[webp])
  }
  assert.match(versions['/images/visual/hero-cockpit.webp'], /^[0-9a-f]{8}$/)
  assert.match(versions['/images/logo-longevity-atlas.png'], /^[0-9a-f]{8}$/)
  const previous = globalThis.__PUBLIC_IMAGE_VERSIONS__
  globalThis.__PUBLIC_IMAGE_VERSIONS__ = versions
  try {
    const sources = resolveVisualSources(MODULE_VISUAL_ASSETS['ai-longevity-coach'])
    assert.equal(sources.fallback, `/images/visual/modules/ai-longevity-coach.png?v=${versions['/images/visual/modules/ai-longevity-coach.png']}`)
    assert.equal(sources.webp, `/images/visual/modules/ai-longevity-coach.webp?v=${versions['/images/visual/modules/ai-longevity-coach.webp']}`)
    assert.equal(sources.isCdn, false)
  } finally {
    if (previous === undefined) delete globalThis.__PUBLIC_IMAGE_VERSIONS__
    else globalThis.__PUBLIC_IMAGE_VERSIONS__ = previous
  }
})

test('new /images/ file references go through the version helper or the html rewrite', () => {
  const imageUrl = /\/images\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|gif|webp|svg|ico)/
  const allowed = new Set([
    'src/data/visualAssets.js',
    'src/data/seo.js',
    'src/lib/publicImageUrl.js',
    'src/lib/publicImageUrl.test.mjs',
    'index.html',
  ])
  const misses = []
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'public') continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(full)
        continue
      }
      if (!/\.(?:js|jsx|mjs|html|css)$/.test(entry.name)) continue
      const rel = path.relative(rootDir, full).split(path.sep).join('/')
      if (allowed.has(rel) || rel.startsWith('scripts/')) continue
      const text = fs.readFileSync(full, 'utf8')
      if (imageUrl.test(text) && !text.includes('versionPublicImage')) misses.push(rel)
      imageUrl.lastIndex = 0
    }
  }
  walk(path.join(rootDir, 'src'))
  walk(rootDir)
  assert.deepEqual(misses, [])
  const visual = fs.readFileSync(path.join(rootDir, 'src/data/visualAssets.js'), 'utf8')
  assert.equal(visual.includes('versionPublicImage(asset.localPath)'), true)
  const vite = fs.readFileSync(path.join(rootDir, 'vite.config.js'), 'utf8')
  assert.equal(vite.includes('publicImageVersionPlugin'), true)
  const plugin = fs.readFileSync(path.join(rootDir, 'scripts/seo/public-image-version-plugin.mjs'), 'utf8')
  assert.equal(plugin.includes('rewritePublicImageUrls'), true)
})
