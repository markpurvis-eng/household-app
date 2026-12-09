import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import { useAssetParam } from '../lib/useAssetParam.ts'
import { linkBtn } from '../lib/ui.ts'

/** "← Barbrook" link back to the asset page, shown on list pages that were opened from an asset. */
export default function AssetBanner() {
  const id = useAssetParam()
  const [name, setName] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    supabase
      .from('properties')
      .select('name')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setName(data?.name ?? null)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (!id) return null
  return (
    <Link to={`/asset/${id}`} className={`${linkBtn} inline-block`}>
      ← {name ?? 'Back'}
    </Link>
  )
}
