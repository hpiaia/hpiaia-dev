import { parsePath, pathOf } from '@/lib/apps'
import { minimizeAll, navigate, open, useWindows } from '@/lib/windows'

function activePath({ windows, focused } = useWindows.getState()) {
  const current = windows.find((win) => win.key === focused)
  return current ? pathOf(current.key, current.sub) : null
}

export function syncDesktopHistory() {
  let disposed = false
  let previous = activePath()

  function restore(event: PopStateEvent) {
    const route = parsePath(location.pathname.split('/').filter(Boolean)) ?? { key: 'about' as const }
    if (event.state?.emptyDesktop && location.pathname === '/') {
      minimizeAll()
    } else {
      open(route.key, route.sub)
      // Opening an existing window normally preserves its selection. Back to an index clears it.
      if (!route.sub) navigate(route.key)
    }
    previous = activePath()
  }

  // A launch can change focus and selection together. Record only the final destination.
  function record() {
    const path = activePath()
    if (disposed || previous === path) return
    previous = path
    // About and the empty desktop both live at the root.
    const url = path ?? '/'
    const state = { emptyDesktop: path === null }
    if (location.pathname === url) history.replaceState(state, '', location.href)
    else history.pushState(state, '', url)
  }

  const unsubscribe = useWindows.subscribe((state, before) => {
    if (activePath(state) !== activePath(before)) queueMicrotask(record)
  })
  window.addEventListener('popstate', restore)
  return () => {
    disposed = true
    unsubscribe()
    window.removeEventListener('popstate', restore)
  }
}
