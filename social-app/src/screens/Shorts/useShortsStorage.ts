import {useCallback, useEffect, useState} from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

const LIKED_STORAGE_KEY = 'treemy:shorts:liked:v1'
const SAVED_STORAGE_KEY = 'treemy:shorts:saved:v1'

async function readIdSet(key: string): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(key)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set()
  } catch {
    return new Set()
  }
}

async function writeIdSet(key: string, next: Set<string>): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify([...next]))
  } catch {}
}

/**
 * Persists local-only Likes and Saves for Shorts reels without emitting any XRPC mutations.
 */
export function useShortsStorage() {
  const [likedUris, setLikedUris] = useState<Set<string>>(() => new Set())
  const [savedUris, setSavedUris] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    let active = true
    void Promise.all([
      readIdSet(LIKED_STORAGE_KEY),
      readIdSet(SAVED_STORAGE_KEY),
    ]).then(([liked, saved]) => {
      if (!active) return
      setLikedUris(liked)
      setSavedUris(saved)
    })
    return () => {
      active = false
    }
  }, [])

  const toggleLike = useCallback((uri: string) => {
    setLikedUris(prev => {
      const next = new Set(prev)
      if (next.has(uri)) next.delete(uri)
      else next.add(uri)
      void writeIdSet(LIKED_STORAGE_KEY, next)
      return next
    })
  }, [])

  const markLiked = useCallback((uri: string) => {
    setLikedUris(prev => {
      if (prev.has(uri)) return prev
      const next = new Set(prev)
      next.add(uri)
      void writeIdSet(LIKED_STORAGE_KEY, next)
      return next
    })
  }, [])

  const toggleSave = useCallback((uri: string) => {
    setSavedUris(prev => {
      const next = new Set(prev)
      if (next.has(uri)) next.delete(uri)
      else next.add(uri)
      void writeIdSet(SAVED_STORAGE_KEY, next)
      return next
    })
  }, [])

  return {
    likedUris,
    savedUris,
    toggleLike,
    markLiked,
    toggleSave,
  }
}

export function formatShortCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`
  return String(count)
}
