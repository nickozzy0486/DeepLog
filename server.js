const database = require("./db")
const express = require('express')
const app = express()
const port = process.env.PORT || 3000

app.use((req, res, next) => {
  console.log(req.method, req.path)
  next()
})
app.use(express.json())
app.use(express.static(__dirname + '/public'))
app.get('/vue.js', (req,res) => res.sendFile(require.resolve('vue/dist/vue.global.prod.js')))
app.get('/dives', (req,res) => res.sendFile(__dirname + '/public/log.html'))
app.get('/dives/new', (req,res) => res.redirect('/dives#new'))
app.use('/api/dives', require('./dives'))
app.use((req,res) => res.status(404).json({ error: 'Page not found' }))
app.use((err,req,res,next) => {
  if (err.status === 400) return res.status(400).json({ error: 'Invalid JSON' })
  res.status(500).json({ error: 'Server error' })
})

async function start() {
  app.locals.db = await database.connect()
  const server = app.listen(Number(port),'127.0.0.1', () => console.log(`DeepLog running at http://localhost:${port}`))
  function stop() {
    server.close(() => database.close())
  }
  process.once('SIGINT',stop)
  process.once('SIGTERM',stop)
}
if (require.main === module) start().catch(async () => {
  console.error('Startup failed. Check MongoDB settings and the local data directory.')
  await database.close()
  process.exitCode = 1
})
module.exports = app
