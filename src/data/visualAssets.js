/**
 * 全站视觉素材注册表
 * - 本地 PNG：public/images/visual/
 * - 可选 Image2 CDN：设置 VITE_IMAGE2_BASE_URL 后按 image2Key 拉取
 *
 * 规范：16:9 模块封面 · 与栏目相关的照片 · 画面中不出现可读文字、商标或医院场景
 */

import { versionPublicImage } from '../lib/publicImageUrl.js'

const IMAGE2_BASE = (import.meta.env?.VITE_IMAGE2_BASE_URL || '').replace(/\/$/, '')

/** @typedef {{ localPath: string, image2Key?: string, aspectRatio?: string, alt: Record<string,string>, prompt: string }} VisualAsset */

/** @type {Record<string, VisualAsset>} */
export const VISUAL_ASSETS = {
  heroCockpit: {
    localPath: '/images/visual/hero-cockpit.png',
    image2Key: 'hero-cockpit',
    aspectRatio: '4/3',
    alt: {
      zh: '长寿医学数字孪生示意图，画面包含生物标志物、睡眠、代谢与认知',
      en: 'Illustration of a longevity digital-health twin, with biomarkers, sleep, metabolism, and cognition',
    },
    prompt:
      'Futuristic longevity medicine dashboard, human health digital twin, biomarkers, sleep, metabolism, cognition, blue white medical UI, clean, scientific, minimalist, Apple style, clinical design',
  },
  bannerTcmPrevention: {
    localPath: '/images/visual/banners/tcm-prevention.png',
    image2Key: 'banner-tcm-prevention',
    aspectRatio: '21/9',
    alt: {
      zh: '中医治未病：顺四时而养生，调体质而防未病',
      en: 'TCM preventive care: seasonal wellness and constitution balance',
    },
    prompt:
      'Chinese preventive medicine, harmony between human and nature, four seasons wellness, modern oriental healthcare, ink landscape, subtle meridian lines, luxury healthcare platform, white jade green color palette',
  },
}

/** @type {Record<string, VisualAsset & { moduleId: string }>} */
export const MODULE_VISUAL_ASSETS = {
  'ai-longevity-coach': {
    moduleId: 'solutions',
    localPath: '/images/visual/modules/ai-longevity-coach.png',
    image2Key: 'module-ai-longevity-coach',
    aspectRatio: '16/9',
    alt: {
      zh: '两位成人在家里的桌边交谈，桌上放着一本合上的空白笔记',
      en: 'Two adults talking at a home table, with a closed blank notebook between them',
    },
    prompt:
      'Documentary photo, two adults talking at a bright home table, one closed blank notebook, no text, no screens',
  },
  'health-skills': {
    moduleId: 'health-skills',
    localPath: '/images/visual/modules/health-skills.png',
    image2Key: 'module-health-skills',
    aspectRatio: '16/9',
    alt: {
      zh: '一位老人在林荫道上缓步行走',
      en: 'An older adult walking at an easy pace on a tree-lined path',
    },
    prompt:
      'Documentary photo, an older adult walking on a tree-lined morning path, no text, no logos',
  },
  'products-evidence': {
    moduleId: 'products',
    localPath: '/images/visual/modules/products-evidence.png',
    image2Key: 'module-products-evidence',
    aspectRatio: '16/9',
    alt: {
      zh: '三只没有标签的玻璃瓶、一本合上的笔记和一片绿叶',
      en: 'Three unlabeled glass bottles, a closed notebook, and a green leaf',
    },
    prompt:
      'Still-life photo, three unlabeled amber bottles, a closed blank notebook, and a leaf, no text, no logos',
  },
  'tcm-prevention': {
    moduleId: 'tcm-prevention',
    localPath: '/images/visual/modules/tcm-prevention.png',
    image2Key: 'module-tcm-prevention',
    aspectRatio: '16/9',
    alt: {
      zh: '窗边木桌上的青瓷茶杯、一束干草药和一片竹叶',
      en: 'A celadon teacup, a bundle of dried herbs, and a bamboo leaf on a wooden table by a window',
    },
    prompt:
      'Still-life photo, celadon teacup, dried herbs, and a bamboo leaf by a lattice window, no text, no seals',
  },
  'longevity-news': {
    moduleId: 'longevity-news',
    localPath: '/images/visual/modules/longevity-news.png',
    image2Key: 'module-longevity-news',
    aspectRatio: '16/9',
    alt: {
      zh: '一位老人坐在窗边，手里拿着一本合上的空白笔记',
      en: 'An older adult by a window, holding a closed blank journal',
    },
    prompt:
      'Documentary photo, an older adult by a bright window holding a closed blank journal, no readable text',
  },
  'translation-opportunities': {
    moduleId: 'translation-opportunities',
    localPath: '/images/visual/modules/translation-opportunities.png',
    image2Key: 'module-translation-opportunities',
    aspectRatio: '16/9',
    alt: {
      zh: '阳光下的会议桌，上面是三本合上的空白笔记和一支铅笔',
      en: 'A sunlit meeting table with three closed blank notebooks and a pencil',
    },
    prompt:
      'Photo of a quiet meeting table, three closed blank notebooks and one pencil, no writing, no people, no screens',
  },
}

/** 模块 path → visualKey */
export const MODULE_PATH_TO_VISUAL_KEY = {
  '/solutions': 'ai-longevity-coach',
  '/health-skills': 'health-skills',
  '/products': 'products-evidence',
  '/tcm-prevention': 'tcm-prevention',
  '/longevity-news': 'longevity-news',
  '/translation-opportunities': 'translation-opportunities',
  '/consult': 'ai-longevity-coach',
}

/**
 * @param {{ localPath: string, image2Key?: string }} asset
 * @returns {string}
 */
export function resolveVisualUrl(asset) {
  if (IMAGE2_BASE && asset.image2Key) {
    return `${IMAGE2_BASE}/${asset.image2Key}`
  }
  return versionPublicImage(asset.localPath)
}

/**
 * @param {{ localPath: string, image2Key?: string }} asset
 * @returns {{ fallback: string, webp: string | null, isCdn: boolean }}
 */
export function resolveVisualSources(asset) {
  if (!asset) {
    return { fallback: '', webp: null, isCdn: false }
  }
  if (IMAGE2_BASE && asset.image2Key) {
    const url = `${IMAGE2_BASE}/${asset.image2Key}`
    return { fallback: url, webp: null, isCdn: true }
  }
  const fallback = versionPublicImage(asset.localPath)
  const webp = versionPublicImage(asset.localPath.replace(/\.png$/i, '.webp'))
  return { fallback, webp, isCdn: false }
}

/** @param {keyof typeof VISUAL_ASSETS} id */
export function getVisualAsset(id) {
  return VISUAL_ASSETS[id]
}

/** @param {keyof typeof VISUAL_ASSETS} id */
export function getVisualAssetUrl(id) {
  const asset = VISUAL_ASSETS[id]
  if (!asset) return ''
  return resolveVisualUrl(asset)
}

/** @param {string} visualKey */
export function getModuleVisualUrl(visualKey) {
  const asset = MODULE_VISUAL_ASSETS[visualKey]
  if (!asset) return ''
  return resolveVisualUrl(asset)
}

/** @param {keyof typeof VISUAL_ASSETS} id */
export function getVisualAssetSources(id) {
  const asset = VISUAL_ASSETS[id]
  return resolveVisualSources(asset)
}

/** @param {string} visualKey */
export function getModuleVisualSources(visualKey) {
  const asset = MODULE_VISUAL_ASSETS[visualKey]
  return resolveVisualSources(asset)
}

/** @param {string} path - module route e.g. /solutions */
export function getModuleVisualSourcesByPath(path) {
  const key = MODULE_PATH_TO_VISUAL_KEY[path]
  return key ? getModuleVisualSources(key) : resolveVisualSources(null)
}

/** @param {string} path */
export function getModuleVisualAlt(path, lang = 'zh') {
  const key = MODULE_PATH_TO_VISUAL_KEY[path]
  const asset = key ? MODULE_VISUAL_ASSETS[key] : null
  if (!asset) return ''
  return asset.alt[lang] || asset.alt.zh
}

/** @param {keyof typeof VISUAL_ASSETS} id @param {string} lang */
export function getVisualAlt(id, lang = 'zh') {
  const asset = VISUAL_ASSETS[id]
  if (!asset) return ''
  return asset.alt[lang] || asset.alt.zh
}

export function isImage2Enabled() {
  return Boolean(IMAGE2_BASE)
}
