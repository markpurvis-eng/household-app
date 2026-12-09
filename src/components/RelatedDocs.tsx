import { useEffect, useState, type ChangeEvent } from 'react'
import { supabase } from '../lib/supabase.ts'
import { openDocument, uploadDocument } from '../lib/docs.ts'
import { linkBtn } from '../lib/ui.ts'

type Column = 'bill_id' | 'policy_id' | 'job_id' | 'supplier_id' | 'asset_id'
type Doc = { id: string; title: string; storage_path: string | null; drive_file_id: string | null }

/** Documents linked to one bill, policy, job, supplier or asset, with a button to attach another. */
export default function RelatedDocs({
  column,
  id,
  collapsible = false,
}: {
  column: Column
  id: string
  /** Hide the list behind a "Show N documents" button until tapped. */
  collapsible?: boolean
}) {
  const [docs, setDocs] = useState<Doc[]>([])
  const [expanded, setExpanded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const { data } = await supabase
        .from('documents')
        .select('id, title, storage_path, drive_file_id')
        .eq(column, id)
        .order('created_at', { ascending: false })
      if (!cancelled) setDocs(data ?? [])
    }
    load()
    return () => {
      cancelled = true
    }
  }, [column, id, reloadKey])

  async function open(d: Doc) {
    if (!d.storage_path) return
    setError(await openDocument(d.storage_path))
  }

  async function attach(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError(await uploadDocument(file, { link: { [column]: id } }))
    setBusy(false)
    setReloadKey((k) => k + 1)
  }

  return (
    <div className="mt-1 text-sm">
      {collapsible && docs.length > 0 && (
        <button type="button" onClick={() => setExpanded((v) => !v)} className={`${linkBtn} block`}>
          {expanded ? 'Hide documents' : `Show ${docs.length} ${docs.length === 1 ? 'document' : 'documents'}`}
        </button>
      )}
      {docs.length > 0 && (!collapsible || expanded) && (
        <ul className="space-y-0.5">
          {docs.map((d) => (
            <li key={d.id}>
              {d.storage_path ? (
                <button type="button" onClick={() => open(d)} className={`${linkBtn} text-left`}>
                  📄 {d.title}
                </button>
              ) : (
                <span className="text-slate-500">
                  📄 {d.title} {d.drive_file_id ? '(waiting to be filed)' : ''}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <label className={`${linkBtn} cursor-pointer`}>
        {busy ? 'Uploading…' : '+ Attach document'}
        <input type="file" accept=".pdf,image/*" onChange={attach} disabled={busy} className="hidden" />
      </label>
      {error && <p className="text-red-600">{error}</p>}
    </div>
  )
}
