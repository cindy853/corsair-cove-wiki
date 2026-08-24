import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const traceRoot = join(process.cwd(), '.next')
const forbiddenFragments = [
  '/.git.codex-temp',
  '/.superpowers/',
  '/docs/',
  '/keywords.json',
  '/关键词',
  '/素材库/',
]

async function findTraceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const results = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return findTraceFiles(path)
    return entry.isFile() && entry.name.endsWith('.nft.json') ? [path] : []
  }))
  return results.flat()
}

const traceFiles = await findTraceFiles(traceRoot)
if (traceFiles.length === 0) throw new Error('No Next.js output trace files were found. Run the production build first.')

const violations = []
for (const traceFile of traceFiles) {
  const trace = JSON.parse(await readFile(traceFile, 'utf8'))
  for (const file of trace.files ?? []) {
    const normalized = `/${file.replaceAll('\\', '/')}`.toLowerCase()
    if (forbiddenFragments.some((fragment) => normalized.includes(fragment.toLowerCase()))) {
      violations.push(`${traceFile}: ${file}`)
    }
  }
}

if (violations.length > 0) {
  throw new Error(`Private workspace files entered the production trace:\n${violations.join('\n')}`)
}

console.log(`Verified ${traceFiles.length} Next.js output trace files contain no private workspace material.`)
