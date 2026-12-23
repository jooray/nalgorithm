import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createFetcher } from '../dist/index.js'

const pk = (c) => c.repeat(64)
const now = Math.floor(Date.now() / 1000)
const RELAYS = ['wss://a.example']

/** Like strfry and most relays: one value that is not 64 hex characters closes the whole request. */
function strictPool(events) {
  return {
    async querySync(_relays, f) {
      if ([...(f.ids ?? []), ...(f.authors ?? [])].some((v) => !/^[0-9a-f]{64}$/.test(v))) return []
      return events.filter((e) => (!f.ids || f.ids.includes(e.id)) && (!f.authors || f.authors.includes(e.pubkey)) && (!f.kinds || f.kinds.includes(e.kind)))
    },
    async get(relays, f) { return (await this.querySync(relays, f))[0] ?? null },
    close() {},
  }
}

test('a follow list with a broken entry still brings everyone else', async () => {
  const pool = strictPool([
    { id: pk('1'), pubkey: pk('a'), kind: 3, created_at: now, content: '', tags: [['p', pk('b')], ['p', 'npub1junk'], ['p', ''], ['p', pk('C')], ['p', pk('b')]] },
    { id: pk('2'), pubkey: pk('b'), kind: 1, created_at: now, content: 'hello', tags: [] },
  ])
  const fetcher = createFetcher({ relays: RELAYS, pool })
  const follows = await fetcher.getFollows(pk('a'))
  assert.deepEqual(follows, [pk('b'), pk('c')])
  assert.deepEqual((await fetcher.getPosts(follows)).map((p) => p.content), ['hello'])
})

test('a quote that names an article by address does not lose the other quoted notes', async () => {
  const quote = (id, tags) => ({ id, pubkey: pk('b'), kind: 1, created_at: now, content: 'look nostr:note1qqqq', tags })
  const pool = strictPool([
    quote(pk('1'), [['q', `30023:${pk('d')}:slug`]]),
    quote(pk('2'), [['q', pk('9')]]),
    { id: pk('9'), pubkey: pk('d'), kind: 1, created_at: now, content: 'the original', tags: [] },
  ])
  const posts = await createFetcher({ relays: RELAYS, pool }).getPosts([pk('b')])
  assert.equal(posts.find((p) => p.id === pk('2')).quotedPost?.content, 'the original')
  assert.equal(posts.find((p) => p.id === pk('1')).quotedPost, undefined)
})

test('a like with a broken id does not lose the other likes', async () => {
  const like = (id, e) => ({ id, pubkey: pk('a'), kind: 7, created_at: now, content: '+', tags: [['e', e]] })
  const pool = strictPool([like(pk('1'), 'note1junk'), like(pk('2'), pk('9')), { id: pk('9'), pubkey: pk('d'), kind: 1, created_at: now, content: 'liked', tags: [] }])
  const likes = await createFetcher({ relays: RELAYS, pool }).getLikes(pk('a'))
  assert.deepEqual(likes.map((l) => l.content), ['liked'])
})
