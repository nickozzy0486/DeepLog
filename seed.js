const database = require('./db')
async function seed() {
  const db = await database.connect()
  const samples = [
    {site:'Molokini Crater',date:'2026-05-12',depthMeters:18,minutes:42,notes:'Yellow tang along the reef.'},
    {site:'Black Rock',date:'2026-05-14',depthMeters:12,minutes:51,notes:'Green sea turtle by the ledge.'},
    {site:'Mala Wharf',date:'2026-05-17',depthMeters:9,minutes:48,notes:'Octopus under the old pier.'}
  ]
  for (const [index,dive] of samples.entries()) {
    await db.collection('dives').updateOne({_id:'sample-'+index},{$setOnInsert:dive},{upsert:true})
  }
  console.log('Sample dives ready.')
}
seed().catch(() => {
  console.error('Seed failed. Stop the local server first and check database settings.')
  process.exitCode = 1
}).finally(database.close)
