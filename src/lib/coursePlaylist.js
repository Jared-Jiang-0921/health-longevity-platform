/** 内置课时还没换成正式地址时用的示例短片。 */
export const DEMO_COURSE_VIDEO_URL =
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'

function videoPath(url) {
  return String(url || '').trim().split('#')[0].split('?')[0]
}

/** 上传资料不算示例。只有仍指向示例短片的内置视频不进播放列表。 */
export function isUnreplacedDemoLesson(lesson) {
  if (!lesson || lesson.fromUpload) return false
  return videoPath(lesson.videoUrl) === DEMO_COURSE_VIDEO_URL
}

export function learnPlaylist(modules, extraLessons = []) {
  const builtIn = (Array.isArray(modules) ? modules : [])
    .map((lesson, sourceIndex) => ({ ...lesson, fromUpload: false, sourceIndex }))
    .filter((lesson) => !isUnreplacedDemoLesson(lesson))
  const uploads = (Array.isArray(extraLessons) ? extraLessons : [])
    .map((lesson) => ({ ...lesson, fromUpload: true }))
  return [...builtIn, ...uploads]
}
