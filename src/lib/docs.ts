import { supabase } from './supabase.ts'
import type { Database } from './database.types.ts'

const BUCKET = 'household-docs'

export type DocLink = Partial<
  Pick<Database['public']['Tables']['documents']['Insert'], 'bill_id' | 'policy_id' | 'job_id' | 'supplier_id' | 'asset_id' | 'property_id'>
>

/** Opens a stored document in a new tab via a short-lived signed link. Returns an error message, or null. */
export async function openDocument(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 300)
  if (error || !data) return error?.message ?? 'Could not open file'
  window.open(data.signedUrl, '_blank', 'noopener')
  return null
}

/** Uploads a file to private storage and records it, optionally linked to a bill, policy, job or supplier. */
export async function uploadDocument(
  file: File,
  opts: { title?: string; kind?: string; expires_on?: string | null; link?: DocLink } = {},
): Promise<string | null> {
  const { data: member, error: mErr } = await supabase.from('household_members').select('household_id').limit(1).single()
  if (mErr || !member) return mErr?.message ?? 'No household found'
  const safe = file.name.replace(/[^A-Za-z0-9._-]+/g, '_')
  const path = `${member.household_id}/${crypto.randomUUID()}-${safe}`
  const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type })
  if (upErr) return upErr.message
  const { error: insErr } = await supabase.from('documents').insert({
    title: opts.title?.trim() || file.name,
    kind: opts.kind ?? 'other',
    storage_path: path,
    expires_on: opts.expires_on || null,
    original_filename: file.name,
    mime_type: file.type || null,
    source: 'upload',
    ...opts.link,
  })
  if (insErr) {
    await supabase.storage.from(BUCKET).remove([path])
    return insErr.message
  }
  return null
}
