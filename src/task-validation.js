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

function invalid(res) {
  return res.status(400).json({
    error: 'Görev alanlarını, önceliği ve durumu README’deki kurallara göre kontrol edin.'
  })
}

function validateTaskChanges(required = []) {
  return (req, res, next) => {
    const changes = readChanges(req.body)
    if (!changes || !Object.keys(changes).length ||
        required.some(field => !changes[field]) ||
        ('priority' in changes && !priorities.includes(changes.priority)) ||
        ('status' in changes && !statuses.includes(changes.status))) {
      return invalid(res)
    }

    req.taskChanges = changes
    next()
  }
}

module.exports = { validateTaskChanges, priorities, statuses }
