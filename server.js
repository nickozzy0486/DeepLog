const express = require('express')
const app = express()
const port = process.env.PORT || 3000

app.use(express.urlencoded({ extended: false }))
app.use(express.json())

app.get('/', (req, res) => res.sendFile(__dirname + '/views/home.html'))
app.get('/dives', (req, res) => res.sendFile(__dirname + '/views/dives.html'))
app.get('/dives/new', (req, res) => res.sendFile(__dirname + '/views/new.html'))
app.get('/style.css', (req, res) => res.sendFile(__dirname + '/views/style.css'))

app.post('/dives', (req, res) => {
  res.json({ message: 'Dive preview only. Nothing was saved.', dive: req.body })
})

app.use((req, res) => {
  res.status(404).send('Page not found. <a href="/">Return to DeepLog</a>')
})

if (require.main === module) {
  app.listen(port, () => console.log(`DeepLog running at http://localhost:${port}`))
}
module.exports = app
