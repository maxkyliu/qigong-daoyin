import { useCallback, useSyncExternalStore } from 'react'

export const ROUTES = ['home', 'learn', 'practice', 'selfcheck', 'settings', 'safety', 'sources', 'liumai', 'research', 'pulse', 'atlas', 'history', 'flow', 'meridians', 'clock', 'sounds', 'styles', 'warmup', 'physics'] as const
export type Route = (typeof ROUTES)[number]

/** Navigate to a route, optionally with one argument (`#/practice/bamai2`) and without a history entry. */
export type Go = (r: Route, replace?: boolean, arg?: string) => void

const ARG_PATTERN = /^[a-z0-9-]{1,32}$/

const segments = (hash: string): string[] => hash.replace(/^#\/?/, '').split('/')

export function parseRoute(hash: string): Route {
  const [name] = segments(hash)
  return (ROUTES as readonly string[]).includes(name) ? (name as Route) : 'home'
}

/** The optional second segment, e.g. a routine id. Anything unexpected is dropped. */
export function parseRouteArg(hash: string): string | undefined {
  const [, arg] = segments(hash)
  return arg && ARG_PATTERN.test(arg) ? arg : undefined
}

const subscribe = (cb: () => void): (() => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

const getHash = (): string => window.location.hash

/** Hash routing so the phone's back button and home-screen relaunch behave naturally. */
export function useHashRoute(): readonly [Route, Go, string | undefined] {
  const hash = useSyncExternalStore(subscribe, getHash, () => '')
  const go = useCallback<Go>((r, replace = false, arg) => {
    const url = arg ? `#/${r}/${arg}` : `#/${r}`
    if (replace) {
      window.history.replaceState(null, '', url)
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    } else {
      window.location.hash = url
    }
  }, [])
  return [parseRoute(hash), go, parseRouteArg(hash)] as const
}
