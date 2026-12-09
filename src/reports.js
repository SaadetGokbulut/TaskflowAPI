const { Router } = require('express')
const store = require('./task-store')

const router = Router()

function summarizeTasks() {
  const tasks = store.read()
  const counts = { total: tasks.length, pending: 0, in_progress: 0, completed: 0 }
  for (const task of tasks) {
    counts[task.status] += 1
  }
  return counts
}

router.get('/completed', (req, res) => res.json({ count: summarizeTasks().completed }))
router.get('/pending', (req, res) => res.json({ count: summarizeTasks().pending }))
router.get('/summary', (req, res) => res.json(summarizeTasks()))

module.exports = router
