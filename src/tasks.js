const { randomUUID } = require('node:crypto')
const { Router } = require('express')
const store = require('./task-store')
const { validateTaskChanges, priorities, statuses } = require('./task-validation')

const router = Router()
function notFound(res) {
  return res.status(404).json({ error: 'Görev bulunamadı.' })
}

router.post('/', validateTaskChanges(['title', 'project', 'assignee']), (req, res) => {
  const now = new Date().toISOString()
  const task = {
    id: randomUUID(),
    description: '',
    priority: 'medium',
    status: 'pending',
    ...req.taskChanges,
    createdAt: now,
    updatedAt: now
  }

  const tasks = store.read()
  tasks.push(task)
  store.write(tasks)
  res.location('/tasks/' + task.id).status(201).json(task)
})

function positiveInteger(value) {
  return typeof value === 'string' && /^[1-9]\d*$/.test(value) &&
    Number.isSafeInteger(Number(value))
}

function listTasks(req, res) {
  const { status, priority, keyword, sort, page, limit } = req.query
  if ((status !== undefined && !statuses.includes(status)) ||
      (priority !== undefined && !priorities.includes(priority)) ||
      (keyword !== undefined && (typeof keyword !== 'string' || !keyword.trim())) ||
      (sort !== undefined && !['createdAt', '-createdAt'].includes(sort)) ||
      (page !== undefined && !positiveInteger(page)) ||
      (limit !== undefined && (!positiveInteger(limit) || Number(limit) > 100))) {
    return res.status(400).json({ error: 'Geçersiz filtre, sıralama veya sayfalama parametresi.' })
  }

  const search = keyword?.trim().toLocaleLowerCase('tr')
  const assignee = req.params.assignee?.toLocaleLowerCase('tr')
  let tasks = store.read().filter(task =>
    (!status || task.status === status) &&
    (!priority || task.priority === priority) &&
    (!assignee || task.assignee.toLocaleLowerCase('tr') === assignee) &&
    (!search || [task.title, task.description].some(value =>
      value.toLocaleLowerCase('tr').includes(search)))
  )

  if (sort) {
    const direction = sort === 'createdAt' ? 1 : -1
    tasks.sort((first, second) => direction * first.createdAt.localeCompare(second.createdAt))
  }
  if (page !== undefined || limit !== undefined) {
    const size = Number(limit ?? 10)
    const offset = (Number(page ?? 1) - 1) * size
    tasks = tasks.slice(offset, offset + size)
  }
  return res.json(tasks)
}

router.get('/', listTasks)
router.get('/search', (req, res) => {
  if (req.query.keyword === undefined) return res.status(400).json({ error: 'keyword gerekli.' })
  return listTasks(req, res)
})
router.get('/assignee/:assignee', listTasks)

router.get('/:id', (req, res) => {
  const task = store.read().find(item => item.id === req.params.id)
  if (!task) return notFound(res)
  res.json(task)
})

function findTaskForUpdate(req, res, next) {
  const tasks = store.read()
  const index = tasks.findIndex(task => task.id === req.params.id)
  if (index === -1) return notFound(res)
  req.taskUpdate = { tasks, index }
  next()
}

router.patch('/:id', findTaskForUpdate, validateTaskChanges(), (req, res) => {
  const { tasks, index } = req.taskUpdate
  const task = { ...tasks[index], ...req.taskChanges, updatedAt: new Date().toISOString() }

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
