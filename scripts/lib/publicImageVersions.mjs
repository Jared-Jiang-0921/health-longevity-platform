/**
 * 按 public/images 的文件内容生成短哈希，并改写 HTML 里的图片 URL。
 */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { versionPublicImage } from '../../src/lib/publicImageUrl.js'

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico'])

const IMAGE_URL = /((?:https:\/\/www\.healthlongevity\.cn)?\/images\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|gif|webp|svg|ico))(\?v=[0-9a-f]+)?/gi

export function shortContentHash(contents) {
  return createHash('sha256').update(contents).digest('hex').slice(0, 8)
}

/**
 * @param {string} imagesDir public/images 的绝对路径
 * @returns {Record<string, string>} 站点路径 → 8 位内容哈希
 */
export function collectPublicImageVersions(imagesDir) {
  /** @type {Record<string, string>} */
  const versions = {}
  if (!imagesDir || !fs.existsSync(imagesDir)) return versions
  const publicDir = path.dirname(imagesDir)

  /** @param {string} dir */
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(full)
        continue
      }
      if (!entry.isFile() || !IMAGE_EXT.has(path.extname(entry.name).toLowerCase())) continue
      const rel = path.relative(publicDir, full).split(path.sep).join('/')
      versions[`/${rel}`] = shortContentHash(fs.readFileSync(full))
    }
  }

  walk(imagesDir)
  return versions
}

/**
 * 把 HTML / 文本里的 /images/ 链接换成带当前内容哈希的 URL。已有 ?v= 会按新哈希重写。
 * @param {string} text
 * @param {Record<string, string>} versions
 */
export function rewritePublicImageUrls(text, versions) {
  if (!text || !versions) return text
  return text.replace(IMAGE_URL, (_full, url) => versionPublicImage(url, versions))
}
