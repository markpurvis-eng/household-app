// Moves documents that Claude staged in the Google Drive inbox into Supabase Storage.
// A `documents` row with drive_file_id set and migrated_at empty still points at Drive;
// this copies the file into the private `household-docs` bucket at
// <household_id>/drive-<document id>.<ext>, then sets storage_path and migrated_at on that row.
// The Drive copy is left alone (read-only access); Claude can trash it later.
//
// Usage:  node scripts/migrate-drive-documents.mjs [--dry-run] [--only <document-id>] [--retry-failed]
//
// Reads .env (gitignored): VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, HOUSE_EMAIL, HOUSE_PASSWORD,
// GOOGLE_SA_KEY_FILE (service account key, kept outside the repo; the Drive inbox folder must be
// shared with the service account's email as Viewer). Optional: HOUSE_LOG_DIR,
// HOUSE_MIGRATE_MAX_MB (10, the bucket limit), HOUSE_MIGRATE_MAX_ATTEMPTS (5), HOUSE_NETWORK_WAIT_MINUTES (10).
// Log: <HOUSE_LOG_DIR>\migrate-drive-<computer name>.log. Retry counts: %USERPROFILE%\.house\migrate-state.json.
// Exit code: 0 = nothing to do or all done, 1 = at least one row failed or setup problem.

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { BUCKET, logDir, signIn } from './lib/storage.mjs'
import { createDriveClient, getAccessToken, loadServiceAccountKey } from './lib/drive.mjs'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
try {
  process.loadEnvFile(path.join(root, '.env'))
} catch {
  console.error('No .env found in the repo root.')
  process.exit(1)
}

const args = process.argv.slice(2)
const flags = new Set()
let onlyId = null
for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (arg === '--only') onlyId = args[++i] ?? ''
  else if (arg.startsWith('--only=')) onlyId = arg.slice('--only='.length)
  else if (['--dry-run', '--retry-failed'].includes(arg)) flags.add(arg)
  else {
    console.error(`Unknown option: ${arg}`)
    process.exit(2)
  }
}
if (onlyId !== null && !/^[0-9a-f-]{36}$/i.test(onlyId)) {
  console.error('--only needs a document id (the uuid from the documents table).')
  process.exit(2)
}
const dryRun = flags.has('--dry-run')
const retryFailed = flags.has('--retry-failed')

const num = (value, fallback) => (Number(value) > 0 ? Number(value) : fallback)
const maxMb = num(process.env.HOUSE_MIGRATE_MAX_MB, 10)
const maxAttempts = num(process.env.HOUSE_MIGRATE_MAX_ATTEMPTS, 5)
const waitMinutes = num(process.env.HOUSE_NETWORK_WAIT_MINUTES, 10)

const host = os.hostname()
fs.mkdirSync(logDir(), { recursive: true })
const logFile = path.join(logDir(), `migrate-drive-${host}.log`)
const redact = (text) => [process.env.HOUSE_PASSWORD].filter(Boolean).reduce((t, s) => t.split(s).join('<hidden>'), String(text))
const log = (message) => {
  const line = redact(message)
  console.log(line)
  fs.appendFileSync(logFile, `${new Date().toISOString()} ${line}\n`)
}

const stateDir = path.join(os.homedir(), '.house')
fs.mkdirSync(stateDir, { recursive: true })
const stateFile = path.join(stateDir, 'migrate-state.json')
const lockFile = path.join(stateDir, 'migrate.lock')
let state = {}
try {
  state = JSON.parse(fs.readFileSync(stateFile, 'utf8'))
} catch {
  // first run, or unreadable: start clean
}

if (!dryRun) {
  try {
    if (Date.now() - fs.statSync(lockFile).mtimeMs < 3600 * 1000) {
      log('Drive migration: another run is already in progress on this PC (migrate.lock); leaving it to finish.')
      process.exit(0)
    }
  } catch {
    // no lock
  }
  fs.writeFileSync(lockFile, `${process.pid} ${new Date().toISOString()}\n`)
  process.on('exit', () => fs.rmSync(lockFile, { force: true }))
}

async function networkUp() {
  try {
    await fetch(`${process.env.VITE_SUPABASE_URL}/auth/v1/health`, {
      headers: { apikey: process.env.VITE_SUPABASE_ANON_KEY ?? '' },
      signal: AbortSignal.timeout(8000),
    })
    return true
  } catch {
    return false
  }
}
const deadline = Date.now() + waitMinutes * 60000
while (!(await networkUp())) {
  if (Date.now() > deadline) {
    log(`Drive migration: no network after ${waitMinutes} minutes; will try again at the next check.`)
    process.exit(1)
  }
  await new Promise((resolve) => setTimeout(resolve, 15000))
}

const MIME_EXT = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic' }
const extFor = (name, mime) => (/\.([A-Za-z0-9]{1,5})$/.exec(name ?? '')?.[1] ?? MIME_EXT[mime] ?? 'bin').toLowerCase()
const permanent = (message) => Object.assign(new Error(message), { permanent: true })
const mb = (bytes) => (bytes / 1048576).toFixed(1)

let supabase
try {
  supabase = await signIn()
} catch (err) {
  log(`FAILED: ${err.message}`)
  process.exit(1)
}

const { data: waiting, error: listError } = await supabase
  .from('documents')
  .select('id, household_id, title, drive_file_id')
  .not('drive_file_id', 'is', null)
  .is('migrated_at', null)
  .order('created_at')
if (listError) {
  log(`FAILED: could not read the documents table: ${listError.message}`)
  process.exit(1)
}
let rows = waiting
if (onlyId) {
  rows = waiting.filter((r) => r.id.toLowerCase() === onlyId.toLowerCase())
  if (rows.length === 0) {
    log(`Drive migration: document ${onlyId} is not waiting to be migrated.`)
    process.exit(1)
  }
}
if (rows.length === 0) {
  log('Drive migration: nothing waiting.')
  process.exit(0)
}

const todo = []
let skipped = 0
for (const row of rows) {
  const fails = state[row.id]?.fails ?? 0
  if (fails >= maxAttempts && !retryFailed) {
    skipped++
    log(`WARNING: "${row.title}" skipped: failed ${fails} times (last: ${state[row.id].lastError}). Fix the cause, then run with --retry-failed.`)
  } else todo.push(row)
}
if (todo.length === 0) {
  log(`Drive migration: ${skipped} document(s) waiting, all skipped after repeated failures.`)
  process.exit(0)
}

log(`Drive migration${dryRun ? ' (dry run)' : ''}: ${todo.length} document(s) to move from Drive to Storage.`)
let drive
try {
  drive = createDriveClient(await getAccessToken(loadServiceAccountKey()))
} catch (err) {
  log(`FAILED: ${err.message}`)
  process.exit(1)
}

const counts = { migrated: 0, already: 0, failed: 0, dry: 0 }

async function migratedElsewhere(id) {
  const { data } = await supabase.from('documents').select('migrated_at').eq('id', id).maybeSingle()
  return !!data?.migrated_at
}

async function migrateOne(row) {
  const label = `"${row.title}"`
  const file = await drive.getFile(row.drive_file_id)
  if (file.mimeType.startsWith('application/vnd.google-apps.')) throw permanent(`it is a Google-native file (${file.mimeType}); only uploaded files can be copied`)
  const size = Number(file.size)
  if (!Number.isFinite(size)) throw permanent('Drive reports no size for it')
  if (size > maxMb * 1048576) throw permanent(`it is ${mb(size)} MB, over the ${maxMb} MB limit`)
  const objectPath = `${row.household_id}/drive-${row.id}.${extFor(file.name, file.mimeType)}`

  if (dryRun) {
    log(`  ${label}: Drive file "${file.name}" (${file.mimeType}, ${mb(size)} MB) would be copied to ${BUCKET}/${objectPath}.`)
    return 'dry'
  }

  const bytes = await drive.download(row.drive_file_id)
  if (bytes.length !== size) throw new Error(`downloaded ${bytes.length} bytes but Drive says ${size}`)
  if (file.md5Checksum && crypto.createHash('md5').update(bytes).digest('hex') !== file.md5Checksum) throw new Error("downloaded file does not match Drive's checksum")

  const bucket = supabase.storage.from(BUCKET)
  const { error: uploadError } = await bucket.upload(objectPath, bytes, { upsert: true, contentType: file.mimeType })
  if (uploadError) throw new Error(`upload to Storage failed: ${uploadError.message}`)
  const folder = objectPath.slice(0, objectPath.lastIndexOf('/'))
  const name = objectPath.slice(objectPath.lastIndexOf('/') + 1)
  const { data: listed, error: verifyError } = await bucket.list(folder, { limit: 10, search: name })
  const stored = listed?.find((o) => o.name === name)
  if (verifyError || !stored || Number(stored.metadata?.size) !== bytes.length) throw new Error('the Storage copy could not be verified (missing or wrong size); the row is untouched')

  const { data: updated, error: updateError } = await supabase
    .from('documents')
    .update({ storage_path: objectPath, migrated_at: new Date().toISOString(), mime_type: file.mimeType, original_filename: file.name })
    .eq('id', row.id)
    .is('migrated_at', null)
    .select('id')
  if (updateError) throw new Error(`row update failed: ${updateError.message}`)
  if (!updated?.length) {
    log(`  ${label}: already migrated by another run.`)
    return 'already'
  }
  log(`  ${label}: copied to ${BUCKET}/${objectPath} (${mb(bytes.length)} MB); row updated.`)
  return 'migrated'
}

for (const row of todo) {
  try {
    counts[await migrateOne(row)]++
    delete state[row.id]
  } catch (err) {
    if (!dryRun && (await migratedElsewhere(row.id))) {
      counts.already++
      delete state[row.id]
      continue
    }
    counts.failed++
    const hint = err.status === 404 ? ' (not found: is the Drive folder shared with the service account?)' : err.status === 403 ? ' (no permission: share the folder with the service account)' : ''
    log(`FAILED: "${row.title}": ${err.message}${hint}`)
    if (!dryRun) {
      const fails = err.permanent ? maxAttempts : (state[row.id]?.fails ?? 0) + 1
      state[row.id] = { fails, lastError: err.message.slice(0, 200), lastAt: new Date().toISOString() }
    }
  }
}
if (!dryRun) fs.writeFileSync(stateFile, JSON.stringify(state, null, 2))

log(
  dryRun
    ? `Drive migration (dry run) finished: ${counts.dry} would be moved, ${counts.failed} problem(s).`
    : `Drive migration finished: ${counts.migrated} moved, ${counts.already} already done, ${counts.failed} failed${skipped ? `, ${skipped} skipped` : ''}.`,
)
process.exit(counts.failed ? 1 : 0)
