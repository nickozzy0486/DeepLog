const {admin} = require("./auth")
const router = require('express').Router()
const { randomUUID } = require('node:crypto')
function missing(res) {
  res.status(404).json({ error: 'Dive not found' })
}

function validate(req,res,next) {
  const { site, date, depthMeters, minutes, notes = '' } = req.body || {}
  const bad = error => res.status(400).json({error})
  if (typeof site !== 'string' || !site.trim() || site.length > 100)
    return bad('Site must be 1–100 characters.')
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date)
    return bad('Enter a valid date in YYYY-MM-DD format.')
  if (!Number.isFinite(depthMeters) || depthMeters <= 0)
    return bad('Depth must be a positive number.')
  if (!Number.isSafeInteger(minutes) || minutes <= 0)
    return bad('Minutes must be a positive whole number.')
  if (typeof notes !== 'string' || notes.length > 1500)
    return bad('Notes must be text up to 1500 characters.')
  req.dive = {site:site.trim(), date, depthMeters, minutes, notes}
  next()
}

router.use((req,res,next) => {
  req.dives = req.app.locals.db.collection('dives')
  next()
})
function display({_id, ...fields}) {
  return {id:_id, ...fields}
}
router.get('/', async (req,res) => {
  const all = await req.dives.find().sort({date:-1}).toArray()
  res.json(all.map(display))
})
router.get('/:id', async (req,res) => {
  const dive = await req.dives.findOne({_id:req.params.id})
  if (!dive) return missing(res)
  res.json(display(dive))
})
router.post('/', admin, validate, async (req,res) => {
  const dive = {_id:randomUUID(), ...req.dive}
  await req.dives.insertOne(dive)
  res.status(201).json(display(dive))
})
router.put('/:id', admin, validate, async (req,res) => {
  const id = req.params.id
  const result = await req.dives.replaceOne({_id:id},req.dive)
  if (!result.matchedCount) return missing(res)
  res.json({id,...req.dive})
})
router.delete('/:id', admin, async (req,res) => {
  const result = await req.dives.deleteOne({_id:req.params.id})
  if (!result.deletedCount) return missing(res)
  res.sendStatus(204)
})
module.exports = router
