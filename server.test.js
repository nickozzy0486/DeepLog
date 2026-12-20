const { test } = require('node:test')
const assert = require('node:assert/strict')
const app = require('./server')

test('DeepLog API', async t => {
  const db = require("./db")
  app.locals.db = await db.connect(true)
  t.after(db.close)
  const server = app.listen(0)
  t.after(() => server.close())
  const base = 'http://localhost:' + server.address().port
  for (const path of ['/', '/dives', '/vue.js','/journal.js']) {
    assert.equal((await fetch(base + path)).status,200)
  }
  async function api(method,path,status,data) {
    const res = await fetch(base + '/api/' + path, {
      method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)
    })
    assert.equal(res.status,status)
    if (status === 204) return
    const value = await res.json()
    if (status >= 400) assert.ok(value.error)
    return value
  }
  const dive = { site:'Reef', date:'2026-03-12', depthMeters:12, minutes:32 }
  await api("POST","dives",400,{...dive,site:{$ne:null}})
  await api("POST","dives",400,{})
  const created = await api('POST','dives',201,dive)
  const path = 'dives/' + created.id
  await api("PUT",path,400,{...dive,minutes:"42"})
  assert.deepEqual(await api('GET',path,200),created)
  assert.ok((await api('GET','dives',200)).some(d => d.id === created.id))
  await api('PUT',path,200,{...dive, minutes:40})
  assert.equal((await api('GET',path,200)).minutes,40)
  await api('DELETE',path,204)
  for (const method of ['GET','PUT','DELETE']) await api(method,path,404,method === 'PUT' ? dive : undefined)
})
