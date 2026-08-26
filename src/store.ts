import { useSyncExternalStore } from 'react'
import db from './data/db.json'
import type { ArizaTalebi, Durum } from './types'

const KEY = 'ariza-bildirim-db-v1'
const listeners = new Set<() => void>()
const KAYITLAR = db.talepler as ArizaTalebi[]

let snapshot: ArizaTalebi[] = KAYITLAR

function emit() {
  listeners.forEach((fn) => fn())
}

function loadFromStorage(): ArizaTalebi[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(KAYITLAR))
      return KAYITLAR
    }
    const parsed = JSON.parse(raw) as ArizaTalebi[]
    return Array.isArray(parsed) ? parsed : KAYITLAR
  } catch {
    return KAYITLAR
  }
}

function init() {
  snapshot = loadFromStorage()
}

if (typeof window !== 'undefined') {
  init()
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return
    snapshot = loadFromStorage()
    emit()
  })
}

function getSnapshot() {
  return snapshot
}

function write(list: ArizaTalebi[]) {
  snapshot = list
  localStorage.setItem(KEY, JSON.stringify(list))
  emit()
}

function subscribe(callback: () => void) {
  listeners.add(callback)
  return () => {
    listeners.delete(callback)
  }
}

export function useTalepler() {
  return useSyncExternalStore(subscribe, getSnapshot, () => KAYITLAR)
}

export function talepEkle(
  veri: Omit<ArizaTalebi, 'id' | 'durum' | 'cozum' | 'olusturmaTarihi' | 'guncellemeTarihi'>,
) {
  const list = snapshot
  const numaralar = list
    .map((t) => Number(t.id.replace(/\D/g, '')))
    .filter((n) => Number.isFinite(n))
  const sira = Math.max(1000, ...numaralar) + 1
  const now = new Date().toISOString()
  const yeni: ArizaTalebi = {
    ...veri,
    id: `ARZ-${sira}`,
    durum: 'alindi',
    cozum: '',
    olusturmaTarihi: now,
    guncellemeTarihi: now,
  }
  write([yeni, ...list])
  return yeni
}

export function talepGuncelle(id: string, durum: Durum, cozum: string) {
  write(
    snapshot.map((t) =>
      t.id === id
        ? { ...t, durum, cozum, guncellemeTarihi: new Date().toISOString() }
        : t,
    ),
  )
}

export function talepSil(id: string) {
  write(snapshot.filter((t) => t.id !== id))
}
