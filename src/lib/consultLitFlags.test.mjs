import assert from 'node:assert/strict'
import test from 'node:test'
import {
  consultLitFlagKey,
  readConsultLitFlags,
  writeConsultLitFlags,
} from './consultLitFlags.js'

function memoryStorage() {
  const map = new Map()
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => { map.set(key, String(value)) },
  }
}

test('a new session starts with literature switches off', () => {
  const storage = memoryStorage()
  assert.deepEqual(readConsultLitFlags('', storage), {
    pubmed: false,
    cochrane: false,
    europepmc: false,
  })
  assert.deepEqual(readConsultLitFlags('sess-new', storage), {
    pubmed: false,
    cochrane: false,
    europepmc: false,
  })
})

test('literature switches stay with that session and can be turned back off', () => {
  const storage = memoryStorage()
  writeConsultLitFlags('sess-a', { pubmed: true, cochrane: false, europepmc: true }, storage)
  writeConsultLitFlags('sess-b', { pubmed: false, cochrane: true, europepmc: false }, storage)
  assert.deepEqual(readConsultLitFlags('sess-a', storage), {
    pubmed: true,
    cochrane: false,
    europepmc: true,
  })
  assert.equal(readConsultLitFlags('sess-b', storage).cochrane, true)
  assert.equal(readConsultLitFlags('sess-b', storage).pubmed, false)
  writeConsultLitFlags('sess-a', { pubmed: false, cochrane: false, europepmc: false }, storage)
  assert.deepEqual(readConsultLitFlags('sess-a', storage), {
    pubmed: false,
    cochrane: false,
    europepmc: false,
  })
  assert.equal(storage.getItem(consultLitFlagKey('sess-a')).includes('"pubmed":false'), true)
})

test('broken saved switches are ignored', () => {
  const storage = memoryStorage()
  storage.setItem(consultLitFlagKey('sess-bad'), '{')
  storage.setItem(consultLitFlagKey('sess-odd'), '[]')
  assert.deepEqual(readConsultLitFlags('sess-bad', storage), {
    pubmed: false,
    cochrane: false,
    europepmc: false,
  })
  assert.deepEqual(readConsultLitFlags('sess-odd', storage), {
    pubmed: false,
    cochrane: false,
    europepmc: false,
  })
})
