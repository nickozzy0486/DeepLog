require('dotenv').config({quiet:true})
const { MongoClient } = require('mongodb')
const { MongoMemoryServer } = require('mongodb-memory-server-core')
const fs = require('node:fs')
let local, client, temporary

async function connect(test = false) {
  if (test || !process.env.MONGODB_URI) {
    const instance = {}
    temporary = test
    if (!test) {
      instance.dbPath = __dirname + '/.data'
      fs.mkdirSync(instance.dbPath, {recursive:true, mode:0o700})
    }
    local = await MongoMemoryServer.create({instance})
    process.env.MONGODB_URI = local.getUri('deeplog')
  }
  client = new MongoClient(process.env.MONGODB_URI)
  await client.connect()
  return client.db()
}

async function close() {
  await client?.close()
  await local?.stop({doCleanup: temporary})
}
module.exports = {connect,close}
