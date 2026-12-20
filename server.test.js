const { test } = require('node:test')
const assert = require('node:assert/strict')
const app = require('./server')

test('DeepLog milestone 1', async t => {
  const server = app.listen(0)
  t.after(() => server.close())
  const base = 'http://localhost:' + server.address().port
  for (const [path, expected] of [
    ['/', 'Below the'], ['/dives', 'Molokini'], ['/dives/new', '<form'], ['/style.css', 'body']
  ]) {
    const response = await fetch(base + path)
    assert.equal(response.status, 200)
    assert.ok((await response.text()).includes(expected))
  }

  const dive = { site: 'Black Rock', minutes: '51' }
  for (const options of [
    { body: new URLSearchParams(dive) },
    { body: JSON.stringify(dive), headers: { 'Content-Type': 'application/json' } }
  ]) {
    const response = await fetch(base + '/dives', { method: 'POST', ...options })
    assert.equal(response.status, 200)
    assert.deepEqual((await response.json()).dive, dive)
  }

  const missing = await fetch(base + '/unknown')
  assert.equal(missing.status, 404)
  assert.match(await missing.text(), /not found/)
})
