import { test } from 'node:test'
import assert from 'node:assert/strict'
import { appIconUrl, startRemoteSignerLogin } from '../src/nostr-login.ts'

test('no location: no icon, and the URI carries no image param', () => {
  assert.equal(appIconUrl(), undefined)
  const s = startRemoteSignerLogin(['wss://relay.example'])
  s.cancel?.()
  assert.ok(!new URL(s.uri).searchParams.has('image'))
})

test('with a location: image is the absolute icon-512.png on that origin', () => {
  globalThis.location = { origin: 'https://nalgorithm.example' }
  try {
    assert.equal(appIconUrl(), 'https://nalgorithm.example/icon-512.png')
    const s = startRemoteSignerLogin(['wss://relay.example'])
    s.cancel?.()
    assert.equal(new URL(s.uri).searchParams.get('image'), 'https://nalgorithm.example/icon-512.png')
  } finally {
    delete globalThis.location
  }
})
