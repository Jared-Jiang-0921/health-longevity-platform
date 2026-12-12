/**
 * 全站视觉素材注册表
 * - 本地 PNG：public/images/visual/
 * - 可选 Image2 CDN：设置 VITE_IMAGE2_BASE_URL 后按 image2Key 拉取
 *
 * 规范：16:9 模块封面 · 白蓝医疗风 · 无真人/医院照片
 */

const IMAGE2_BASE = (import.meta.env.VITE_IMAGE2_BASE_URL || '').replace(/\/$/, '')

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
      zh: '一尊淡蓝色的人体玻璃像，表示数字健康孪生',
      en: 'A pale blue glass figure standing in for a digital health twin',
    },
    prompt:
      'Quiet still life, one frosted pale-blue glass human figure on a white background, no text, no charts, no interface',
  },
  'health-skills': {
    moduleId: 'health-skills',
    localPath: '/images/visual/modules/health-skills.png',
    image2Key: 'module-health-skills',
    aspectRatio: '16/9',
    alt: {
      zh: '一本空白笔记和几颗相连的玻璃珠',
      en: 'A blank notebook and a few linked glass beads',
    },
    prompt:
      'Quiet still life, an open blank notebook and pale-blue glass beads linked by a thin line, no text, no diagram labels',
  },
  'products-evidence': {
    moduleId: 'products',
    localPath: '/images/visual/modules/products-evidence.png',
    image2Key: 'module-products-evidence',
    aspectRatio: '16/9',
    alt: {
      zh: '三只装有淡蓝液体的玻璃瓶和一本合上的笔记',
      en: 'Three glass flasks of pale blue liquid and a closed notebook',
    },
    prompt:
      'Quiet laboratory still life, three glass flasks of pale blue liquid and a closed blank notebook, no people, no screens, no text',
  },
  'tcm-prevention': {
    moduleId: 'tcm-prevention',
    localPath: '/images/visual/modules/tcm-prevention.png',
    image2Key: 'module-tcm-prevention',
    aspectRatio: '16/9',
    alt: {
      zh: '一杯青瓷茶、一片竹叶和一碟药材',
      en: 'A celadon cup of tea, a bamboo leaf, and a dish of herbs',
    },
    prompt:
      'Quiet still life, a plain celadon teacup, one bamboo leaf, and a small dish of dried herbs, no writing, no seals',
  },
  'longevity-news': {
    moduleId: 'longevity-news',
    localPath: '/images/visual/modules/longevity-news.png',
    image2Key: 'module-longevity-news',
    aspectRatio: '16/9',
    alt: {
      zh: '一本空白期刊和一枚简单的分子模型',
      en: 'A blank journal and a simple molecular model',
    },
    prompt:
      'Quiet still life, a closed blank journal and a small blue molecular model, no masthead, no article text',
  },
  'translation-opportunities': {
    moduleId: 'translation-opportunities',
    localPath: '/images/visual/modules/translation-opportunities.png',
    image2Key: 'module-translation-opportunities',
    aspectRatio: '16/9',
    alt: {
      zh: '三张空白卡片和一支铅笔，表示栏目仍是计划',
      en: 'Three blank cards and a pencil, for columns that are still a plan',
    },
    prompt:
      'Quiet still life, three blank white cards and one blue pencil, no writing, no people, no screens',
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
  return asset.localPath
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
  const fallback = asset.localPath
  const webp = fallback.replace(/\.png$/i, '.webp')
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
