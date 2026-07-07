'use client'

import { useCallback, useEffect, useState } from 'react'

const TRIP_STORAGE_KEY = 'cynophel.trip'
const TRIP_EVENT = 'cynophel:trip-changed'

export type TripItemType = 'event' | 'tour' | 'safari' | 'package' | 'property'

export interface TripItem {
  id: string
  type: TripItemType
  slug: string
  title: string
  imageUrl?: string | null
  meta?: string
  addedAt: string
}

function readTrip(): TripItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(TRIP_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as TripItem[]) : []
  } catch {
    return []
  }
}

function writeTrip(items: TripItem[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(items))
  window.dispatchEvent(new Event(TRIP_EVENT))
}

export function useTrip() {
  const [items, setItems] = useState<TripItem[]>([])

  useEffect(() => {
    const sync = () => setItems(readTrip())
    sync()
    window.addEventListener(TRIP_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(TRIP_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const has = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items],
  )

  const add = useCallback((item: Omit<TripItem, 'addedAt'>) => {
    const current = readTrip()
    if (current.some((existing) => existing.id === item.id)) return
    writeTrip([...current, { ...item, addedAt: new Date().toISOString() }])
  }, [])

  const remove = useCallback((id: string) => {
    writeTrip(readTrip().filter((item) => item.id !== id))
  }, [])

  const toggle = useCallback((item: Omit<TripItem, 'addedAt'>) => {
    const current = readTrip()
    if (current.some((existing) => existing.id === item.id)) {
      writeTrip(current.filter((existing) => existing.id !== item.id))
    } else {
      writeTrip([...current, { ...item, addedAt: new Date().toISOString() }])
    }
  }, [])

  const clear = useCallback(() => writeTrip([]), [])

  return { items, count: items.length, has, add, remove, toggle, clear }
}
