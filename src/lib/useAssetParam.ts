import { useSearchParams } from 'react-router-dom'

/** The asset (a row in `properties`) a list page is filtered to, from `?asset=<id>`. Null means all assets. */
export function useAssetParam(): string | null {
  const [params] = useSearchParams()
  return params.get('asset')
}
