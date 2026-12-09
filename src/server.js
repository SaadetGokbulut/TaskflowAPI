const express = require('express')
const tasks = require('./tasks')
const reports = require('./reports')

const app = express()

app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.path)
  next()
})
app.use(express.json())
app.use('/tasks', tasks)
app.use('/reports', reports)
app.use((req, res) => res.status(404).json({ error: 'Uç bulunamadı.' }))
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Geçersiz JSON gövdesi.' })
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'İstek gövdesi çok büyük.' })
  }
  if (error.status === 415) {
    return res.status(415).json({ error: 'Desteklenmeyen içerik kodlaması.' })
  }
  console.error(error)
  res.status(500).json({ error: 'Sunucu işlemi tamamlayamadı.' })
})

const port = Number(process.env.PORT || 3000)
app.listen(port, '127.0.0.1', () => {
  console.log(`TaskFlow http://127.0.0.1:${port} adresinde çalışıyor.`)
})
