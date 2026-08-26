import { useSyncExternalStore } from 'react'
import type { ArizaTalebi, Durum } from './types'

const KEY = 'ariza-bildirim-talepler'
const listeners = new Set<() => void>()

const ORNEKLER: ArizaTalebi[] = [
  {
    id: 'ARZ-1001',
    ad: 'Ahmet',
    soyad: 'Yılmaz',
    tel: '05321234567',
    tc: '12345678901',
    aciklama: 'Binadaki asansör 2 gündür çalışmıyor, kapı kat arasında sıkışıyor.',
    durum: 'alindi',
    cozum: '',
    olusturmaTarihi: '2026-08-25T09:12:00.000Z',
    guncellemeTarihi: '2026-08-25T09:12:00.000Z',
  },
  {
    id: 'ARZ-1002',
    ad: 'Ayşe',
    soyad: 'Demir',
    tel: '05419876543',
    tc: '10987654321',
    aciklama: 'Bodrum kattaki su vanasından kaçak var, daireye su sızıyor.',
    durum: 'islemde',
    cozum: 'Tesisatçı yönlendirildi, vananın değiştirilmesi bekleniyor.',
    olusturmaTarihi: '2026-08-24T14:40:00.000Z',
    guncellemeTarihi: '2026-08-26T08:20:00.000Z',
  },
  {
    id: 'ARZ-1003',
    ad: 'Mehmet',
    soyad: 'Kaya',
    tel: '05551112233',
    tc: '11122233344',
    aciklama: 'Otopark aydınlatması yanmıyor, gece güvenlik sorunu oluşuyor.',
    durum: 'cozuldu',
    cozum: 'Arızalı armatürler değiştirildi, aydınlatma tekrar çalışıyor.',
    olusturmaTarihi: '2026-08-20T11:05:00.000Z',
    guncellemeTarihi: '2026-08-22T16:45:00.000Z',
  },
]

let snapshot: ArizaTalebi[] = ORNEKLER

function emit() {
  listeners.forEach((fn) => fn())
}

function loadFromStorage(): ArizaTalebi[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(ORNEKLER))
      return ORNEKLER
    }
    const parsed = JSON.parse(raw) as ArizaTalebi[]
    return Array.isArray(parsed) ? parsed : ORNEKLER
  } catch {
    return ORNEKLER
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
  return useSyncExternalStore(subscribe, getSnapshot, () => ORNEKLER)
}

export function talepEkle(
  veri: Omit<ArizaTalebi, 'id' | 'durum' | 'cozum' | 'olusturmaTarihi' | 'guncellemeTarihi'>,
) {
  const list = snapshot
  const sira = 1000 + list.length + 1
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
