import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chatCompletionStream } from '../dist/index.js'

const frame = (text) => `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}`

async function stream(chunks) {
  const real = globalThis.fetch
  globalThis.fetch = async () => new Response(new ReadableStream({
    start(c) { for (const x of chunks) c.enqueue(new TextEncoder().encode(x)); c.close() },
  }))
  const seen = []
  try {
    return { full: await chatCompletionStream({ apiBaseUrl: 'https://framing.example', apiKey: 'k', model: 'm' }, [], (t) => seen.push(t)), seen }
  } finally { globalThis.fetch = real }
}

test('frames ending in CRLF are read as they arrive', async () => {
  const { full, seen } = await stream([`${frame('Good ')}\r\n\r\n`, `${frame('morning')}\r`, '\n\r\n', 'data: [DONE]\r\n\r\n'])
  assert.equal(full, 'Good morning')
  assert.deepEqual(seen, ['Good ', 'morning'])
})

test('a last frame without a blank line after it is not lost', async () => {
  assert.equal((await stream([`${frame('Good ')}\n\n${frame('morning')}`])).full, 'Good morning')
})
