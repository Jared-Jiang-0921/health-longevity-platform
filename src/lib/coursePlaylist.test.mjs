import assert from 'node:assert/strict'
import test from 'node:test'
import { getCourseById } from '../data/courses.js'
import { DEMO_COURSE_VIDEO_URL, isUnreplacedDemoLesson, learnPlaylist } from './coursePlaylist.js'

test('a built-in flower video stays out of the playlist', () => {
  const course = getCourseById(6)
  const playlist = learnPlaylist(course.modules, [
    { title: '上传的拉伸', videoUrl: '/api/module-assets/1' },
  ])
  assert.equal(playlist.some((item) => String(item.videoUrl || '').includes('flower.mp4')), false)
  assert.deepEqual(playlist.map((item) => item.title), ['上传的拉伸'])
  assert.equal(playlist[0].fromUpload, true)
})

test('text lessons stay, and the sample video does not play first', () => {
  const course = getCourseById(1)
  const playlist = learnPlaylist(course.modules, [
    { title: '上传的饮食课', videoUrl: 'https://cdn.example/diet.mp4' },
  ])
  assert.deepEqual(playlist.map((item) => item.title), [
    '宏量与微量营养素',
    '蓝区饮食模式',
    '上传的饮食课',
  ])
  assert.equal(playlist[0].sourceIndex, 1)
  assert.equal(playlist[0].type, 'document')
})

test('a replaced video url stays, including one that only looks similar', () => {
  const real = { type: 'video', title: '正式课', videoUrl: 'https://cdn.example/lesson.mp4' }
  const demoWithQuery = { type: 'video', title: '示例', videoUrl: `${DEMO_COURSE_VIDEO_URL}?cache=1` }
  assert.equal(isUnreplacedDemoLesson(real), false)
  assert.equal(isUnreplacedDemoLesson(demoWithQuery), true)
  assert.equal(isUnreplacedDemoLesson({ type: 'document', title: '讲义' }), false)
  const playlist = learnPlaylist([real, demoWithQuery])
  assert.deepEqual(playlist.map((item) => item.title), ['正式课'])
})
