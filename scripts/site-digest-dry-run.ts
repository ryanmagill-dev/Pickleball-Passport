/**
 * Print the daily site digest. Never posts to Slack.
 *
 *   npm run digest:dry-run
 *
 * Reads .env and then .env.local when those files exist. Values already
 * in the shell win. When DATABASE_URL or VERCEL_TOKEN is present, the
 * script reads those sources. It does not call the Slack webhook.
 */

import fs from 'fs'
import path from 'path'
import { collectDigest, formatDigest } from '../lib/digest/site-digest'

loadLocalEnv(path.resolve(__dirname, '..'))

async function main() {
  try {
    const report = await collectDigest(new Date())
    console.log(formatDigest(report))
    console.error('\nDry run. Nothing was posted to Slack.')
  } catch {
    console.error('Dry run failed before a message could be built.')
    process.exit(1)
  }
}

function loadLocalEnv(root: string) {
  const merged = {
    ...readEnvFile(path.join(root, '.env')),
    ...readEnvFile(path.join(root, '.env.local')),
  }
  for (const [key, value] of Object.entries(merged)) {
    if (process.env[key] === undefined) process.env[key] = value
  }
}

function readEnvFile(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) return {}
  const out: Record<string, string> = {}
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const key = line.slice(0, eq).trim()
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue
    let value = line.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    out[key] = value
  }
  return out
}

void main()
