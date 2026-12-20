const database = require('./db')
const argon2 = require('argon2')
const { randomBytes } = require('node:crypto')

async function demo() {
  const db = await database.connect()
  for (const role of ['member','admin']) {
    const username = 'demo-' + role
    const password = randomBytes(18).toString('base64url')
    const hash = await argon2.hash(password)
    await db.collection('users').updateOne(
      {_id:username, demo:true}, {$set:{role,hash}}, {upsert:true}
    )
    console.log(username, password)
  }
  await db.collection('sessions').deleteMany({'session.user.username':{$in:['demo-admin','demo-member']}})
}
demo().catch(() => {
  console.error('Cannot provision demo users. Stop the app and check for username conflicts.')
  process.exitCode = 1
}).finally(database.close)
