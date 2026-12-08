const fs = require('node:fs')
const path = require('node:path')

const file = process.env.TASKS_FILE || path.join(__dirname, '../data/tasks.json')

function read() {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

function write(tasks) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const temporary = file + '.tmp'
  fs.writeFileSync(temporary, JSON.stringify(tasks, null, 2) + '\n')
  fs.renameSync(temporary, file)
}

module.exports = { read, write }
