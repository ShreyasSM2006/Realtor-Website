import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { readList, writeList } from './hooks'

export type Toast = { id: number; message: string; tone?: 'default' | 'warn' }

type StoreContextValue = {
  wishlist: string[]
  compare: string[]
  recent: string[]
  toggleWishlist: (id: string, title?: string) => void
  hasWishlist: (id: string) => boolean
  clearWishlist: () => void
  toggleCompare: (id: string, title?: string) => void
  hasCompare: (id: string) => boolean
  clearCompare: () => void
  trackRecent: (id: string) => void
  toasts: Toast[]
  notify: (message: string, tone?: 'default' | 'warn') => void
  dismissToast: (id: number) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>(() => readList('sm-wishlist'))
  const [compare, setCompare] = useState<string[]>(() => readList('sm-compare').slice(0, 3))
  const [recent, setRecent] = useState<string[]>(() => readList('sm-recent').slice(0, 6))
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => { writeList('sm-wishlist', wishlist) }, [wishlist])
  useEffect(() => { writeList('sm-compare', compare) }, [compare])
  useEffect(() => { writeList('sm-recent', recent) }, [recent])

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'sm-wishlist') setWishlist(readList('sm-wishlist'))
      if (e.key === 'sm-compare') setCompare(readList('sm-compare').slice(0, 3))
      if (e.key === 'sm-recent') setRecent(readList('sm-recent').slice(0, 6))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const dismissToast = useCallback((id: number) => {
    setToasts(old => old.filter(t => t.id !== id))
  }, [])

  const notify = useCallback((message: string, tone: 'default' | 'warn' = 'default') => {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    setToasts(old => [...old.slice(-2), { id, message, tone }])
    window.setTimeout(() => {
      setToasts(old => old.filter(t => t.id !== id))
    }, 3200)
  }, [])

  const toggleWishlist = useCallback((id: string, title?: string) => {
    setWishlist(old => {
      const exists = old.includes(id)
      notify(exists ? `Removed ${title || 'property'} from shortlist` : `Saved ${title || 'property'} to shortlist`)
      return exists ? old.filter(x => x !== id) : [...old, id]
    })
  }, [notify])

  const hasWishlist = useCallback((id: string) => wishlist.includes(id), [wishlist])
  const clearWishlist = useCallback(() => {
    setWishlist([])
    notify('Shortlist cleared')
  }, [notify])

  const toggleCompare = useCallback((id: string, title?: string) => {
    setCompare(old => {
      if (old.includes(id)) {
        notify(`Removed ${title || 'property'} from comparison`)
        return old.filter(x => x !== id)
      }
      if (old.length >= 3) {
        notify('You can compare up to 3 properties at a time.', 'warn')
        return old
      }
      notify(`Added ${title || 'property'} to comparison (${old.length + 1}/3)`)
      return [...old, id]
    })
  }, [notify])

  const hasCompare = useCallback((id: string) => compare.includes(id), [compare])
  const clearCompare = useCallback(() => {
    setCompare([])
    notify('Comparison cleared')
  }, [notify])

  const trackRecent = useCallback((id: string) => {
    setRecent(old => [id, ...old.filter(x => x !== id)].slice(0, 6))
  }, [])

  const value = useMemo<StoreContextValue>(() => ({
    wishlist,
    compare,
    recent,
    toggleWishlist,
    hasWishlist,
    clearWishlist,
    toggleCompare,
    hasCompare,
    clearCompare,
    trackRecent,
    toasts,
    notify,
    dismissToast
  }), [wishlist, compare, recent, toggleWishlist, hasWishlist, clearWishlist, toggleCompare, hasCompare, clearCompare, trackRecent, toasts, notify, dismissToast])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
