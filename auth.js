const session = require('express-session')
const { MongoStore } = require('connect-mongo')
const { randomBytes } = require('node:crypto')
const argon2 = require('argon2')
const router = require('express').Router()

function sessions(db) {
  return session({
    name: 'deeplog.sid',
    secret: process.env.SESSION_SECRET || randomBytes(48).toString('hex'),
    store: MongoStore.create({client:db.client, dbName:db.databaseName, stringify:false}),
    resave:false,
    saveUninitialized:false,
    cookie:{httpOnly:true, sameSite:'lax', secure:process.env.NODE_ENV === 'production', maxAge:8*3600000}
  })
}

router.get('/session', (req,res) => res.json({user:req.session.user || null}))
router.post('/logout', (req,res,next) => {
  req.session.destroy(error => {
    if (error) return next(error)
    res.clearCookie('deeplog.sid')
    res.sendStatus(204)
  })
})
router.use((req,res,next) => {
  const {username,password} = req.body || {}
  if (typeof username !== 'string' || !/^[a-z0-9_-]{3,32}$/i.test(username) ||
      typeof password !== 'string' || password.length < 12 || password.length > 128)
    return res.status(400).json({error:'Use 3–32 letters, digits, underscores or hyphens and a 12–128 character password.'})
  req.username = username.toLowerCase()
  req.users = req.app.locals.db.collection('users')
  next()
})
router.post('/register', async (req,res) => {
  const hash = await argon2.hash(req.body.password)
  try {
    await req.users.insertOne({_id:req.username,hash,role:'member'})
    res.status(201).json({username:req.username,role:'member'})
  } catch (error) {
    if (error.code !== 11000) throw error
    res.status(409).json({error:'Username taken.'})
  }
})
router.post('/login', async (req,res,next) => {
  const account = await req.users.findOne({_id:req.username})
  if (!account || !await argon2.verify(account.hash,req.body.password))
    return res.status(401).json({error:'Invalid login.'})
  req.session.regenerate(error => {
    if (error) return next(error)
    req.session.user = {username:account._id,role:account.role}
    res.json({user:req.session.user})
  })
})

function admin(req,res,next) {
  if (!req.session.user) return res.status(401).json({error:'Sign in first.'})
  if (req.session.user.role !== 'admin') return res.status(403).json({error:'Admin access required.'})
  next()
}
module.exports = {sessions,router,admin}
