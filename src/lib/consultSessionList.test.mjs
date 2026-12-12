import assert from 'node:assert/strict'
import test from 'node:test'
import { consultSessionKind, sessionsToClear } from './consultSessionList.js'

const rows = [
  { id: 'p', entry: 'professional' },
  { id: 'g', entry: 'general' },
  { id: 'old' },
  { id: 't', entry: 'tcm' },
]

test('missing entry counts as self-care', () => {
  assert.equal(consultSessionKind({}), 'general')
  assert.equal(consultSessionKind({ entry: 'professional' }), 'professional')
})

test('clear keeps the other consult type', () => {
  assert.deepEqual(sessionsToClear(rows, 'professional').map((row) => row.id), ['p'])
  assert.deepEqual(sessionsToClear(rows, 'general').map((row) => row.id), ['g', 'old'])
  assert.deepEqual(sessionsToClear(rows, 'tcm').map((row) => row.id), ['t'])
})
