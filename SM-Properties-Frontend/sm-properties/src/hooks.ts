import { useEffect } from 'react'

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | SM Properties` : 'SM Properties | Considered Real Estate in Thane'
  }, [title])
}

export function slugifyArea(name: string) {
  return name.toLowerCase().trim().replace(/\s+/g, '-')
}

export function formatMoneyShort(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`
  if (n >= 100000) return `₹${(n / 100000).toFixed(0)} L`
  return `₹${n.toLocaleString('en-IN')}`
}

export function readList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function writeList(key: string, items: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items))
  } catch {
    // ignore storage quota / privacy mode errors
  }
}
