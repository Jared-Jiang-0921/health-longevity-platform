/**
 * Vite 插件：构建和 dev 启动时按 public/images 内容哈希注入版本表，并改写 index.html 里的图片 URL。
 * 同名替换图片后，正常 build 会得到新的 ?v=，浏览器不再命中 7 天旧缓存。
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { collectPublicImageVersions, rewritePublicImageUrls } from '../lib/publicImageVersions.mjs'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export function publicImageVersionPlugin() {
  const versions = collectPublicImageVersions(path.join(rootDir, 'public/images'))
  return {
    name: 'public-image-versions',
    config() {
      return {
        define: {
          'globalThis.__PUBLIC_IMAGE_VERSIONS__': JSON.stringify(versions),
        },
      }
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return rewritePublicImageUrls(html, versions)
      },
    },
  }
}
