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
const auth = require('./auth')
app.use('/api', (req,res,next) => {
  res.set('Cache-Control','no-store')
  app.locals.sessions(req,res,next)
})
app.use('/api/auth', auth.router)
app.use('/api/dives', require('./dives'))
app.use((req,res) => res.status(404).json({ error: 'Page not found' }))
app.use((err,req,res,next) => {
  if (err.status === 400) return res.status(400).json({ error: 'Invalid JSON' })
  res.status(500).json({ error: 'Server error' })
})

async function start() {
  app.locals.db = await database.connect()
  app.locals.sessions = auth.sessions(app.locals.db)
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
