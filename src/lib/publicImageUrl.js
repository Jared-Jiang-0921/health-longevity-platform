/**
 * 给 /images/ 下的静态图加上 ?v=<内容哈希>。
 * 磁盘路径不变，Nginx / Vite 仍按原文件提供；查询串只用来避开同名覆盖后的强缓存。
 * 构建时 Vite 会把 globalThis.__PUBLIC_IMAGE_VERSIONS__ 换成哈希表。
 * 预渲染在 Node 里写入同一张表。表为空时保持原 URL。
 */

const IMAGE_PATH = /^\/images\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|gif|webp|svg|ico)$/i

export function activeImageVersions() {
  const injected = globalThis.__PUBLIC_IMAGE_VERSIONS__
  if (injected && typeof injected === 'object') return injected
  return null
}

/** @param {string} url */
export function publicImagePath(url) {
  if (!url || typeof url !== 'string') return ''
  const bare = url.split(/[?#]/)[0]
  const idx = bare.indexOf('/images/')
  if (idx < 0) return ''
  const imagePath = bare.slice(idx)
  if (!IMAGE_PATH.test(imagePath) || imagePath.includes('..')) return ''
  return imagePath
}

/**
 * @param {string} url
 * @param {Record<string, string> | null | undefined} [versions]
 */
export function versionPublicImage(url, versions = activeImageVersions()) {
  const imagePath = publicImagePath(url)
  if (!imagePath || !versions) return url
  const hash = versions[imagePath]
  if (!hash) return url
  const joiner = url.includes('?') ? '&' : '?'
  if (/[?&]v=/.test(url)) return url
  return `${url}${joiner}v=${hash}`
}
