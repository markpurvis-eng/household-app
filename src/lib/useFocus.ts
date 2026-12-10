import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

/** The item a search result pointed at, from `?focus=<id>`. */
export function useFocusId(): string | null {
  const [params] = useSearchParams()
  return params.get('focus')
}

/** Once the list has loaded, scrolls the focused card to the top of the page. */
export function useScrollToFocus(ready: boolean) {
  const focus = useFocusId()
  useEffect(() => {
    if (!ready || !focus) return
    // Items near the end of a list can't reach the top of the screen unless there is room below them,
    // so add a screen's worth of space under the page while an item is focused.
    const main = document.querySelector('main')
    const before = main?.style.paddingBottom ?? ''
    if (main) main.style.paddingBottom = '100vh'
    document.getElementById(`item-${focus}`)?.scrollIntoView({ block: 'start' })
    return () => {
      if (main) main.style.paddingBottom = before
    }
  }, [ready, focus])
}

/** Extra classes for a list card: room above it when scrolled to, and a ring when it is the focused one. */
export function focusCls(id: string, focus: string | null): string {
  return `scroll-mt-2${focus === id ? ' ring-2 ring-blue-400' : ''}`
}
