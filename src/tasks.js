const { randomUUID } = require('node:crypto')
const { Router } = require('express')
const store = require('./task-store')

const router = Router()
const fields = ['title', 'description', 'project', 'assignee', 'priority', 'status']
const priorities = ['low', 'medium', 'high']
const statuses = ['pending', 'in_progress', 'completed']

function readChanges(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const changes = {}
  for (const [key, value] of Object.entries(body)) {
    if (!fields.includes(key) || typeof value !== 'string' || !value.trim()) return null
    changes[key] = value.trim()
  }
  return changes
}

function isValid(task) {
  return Boolean(task.title && task.project && task.assignee &&
    priorities.includes(task.priority) && statuses.includes(task.status))
}

function invalid(res) {
  return res.status(400).json({
    error: 'Görev alanlarını, önceliği ve durumu README’deki kurallara göre kontrol edin.'
  })
}

function notFound(res) {
  return res.status(404).json({ error: 'Görev bulunamadı.' })
}

router.post('/', (req, res) => {
  const changes = readChanges(req.body)
  if (!changes) return invalid(res)
  const now = new Date().toISOString()
  const task = {
    id: randomUUID(),
    description: '',
    priority: 'medium',
    status: 'pending',
    ...changes,
    createdAt: now,
    updatedAt: now
  }
  if (!isValid(task)) return invalid(res)

  const tasks = store.read()
  tasks.push(task)
  store.write(tasks)
  res.location('/tasks/' + task.id).status(201).json(task)
})

router.get('/', (req, res) => res.json(store.read()))

router.get('/:id', (req, res) => {
  const task = store.read().find(item => item.id === req.params.id)
  if (!task) return notFound(res)
  res.json(task)
})

router.patch('/:id', (req, res) => {
  const tasks = store.read()
  const index = tasks.findIndex(task => task.id === req.params.id)
  if (index === -1) return notFound(res)

  const changes = readChanges(req.body)
  if (!changes || Object.keys(changes).length === 0) return invalid(res)
  const task = { ...tasks[index], ...changes, updatedAt: new Date().toISOString() }
  if (!isValid(task)) return invalid(res)

  tasks[index] = task
  store.write(tasks)
  res.json(task)
})

router.delete('/:id', (req, res) => {
  const tasks = store.read()
  const index = tasks.findIndex(task => task.id === req.params.id)
  if (index === -1) return notFound(res)
  tasks.splice(index, 1)
  store.write(tasks)
  res.status(204).end()
})

module.exports = router
