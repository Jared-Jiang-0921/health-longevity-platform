import assert from 'node:assert/strict'
import test from 'node:test'
import { showProfessionalCiteCheck } from './consultCiteCheck.js'

const ready = {
  armed: true,
  last: true,
  professional: true,
  content: '步行可以作为日常活动。',
}

test('a just-finished professional answer waits for the citation check', () => {
  assert.equal(showProfessionalCiteCheck(ready), true)
  assert.equal(showProfessionalCiteCheck({ ...ready, resolved: { content: '已核对' } }), false)
})

test('citation check stays off while generating, and for other answers', () => {
  assert.equal(showProfessionalCiteCheck({ ...ready, streaming: true }), false)
  assert.equal(showProfessionalCiteCheck({ ...ready, last: false }), false)
  assert.equal(showProfessionalCiteCheck({ ...ready, professional: false }), false)
  assert.equal(showProfessionalCiteCheck({ ...ready, crisis: true }), false)
  assert.equal(showProfessionalCiteCheck({ ...ready, armed: false }), false)
  assert.equal(showProfessionalCiteCheck({ ...ready, content: '  ' }), false)
})
