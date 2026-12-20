const router = require('express').Router()
const { randomUUID } = require('node:crypto')
const dives = new Map()
function missing(res) {
  res.status(404).json({ error: 'Dive not found' })
}

router.get('/', (req,res) => res.json([...dives.values()]))
router.get('/:id', (req,res) => {
  const dive = dives.get(req.params.id)
  if (!dive) return missing(res)
  res.json(dive)
})
router.post('/', (req,res) => {
  const dive = { ...req.body, id: randomUUID() }
  dives.set(dive.id, dive)
  res.status(201).json(dive)
})
router.put('/:id', (req,res) => {
  const id = req.params.id
  if (!dives.has(id)) return missing(res)
  const dive = { ...req.body, id }
  dives.set(id, dive)
  res.json(dive)
})
router.delete('/:id', (req,res) => {
  if (!dives.delete(req.params.id)) return missing(res)
  res.sendStatus(204)
})
module.exports = router
