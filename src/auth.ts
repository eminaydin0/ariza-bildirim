import db from './data/db.json'

export type Oturum = {
  kullaniciAdi: string
  ad: string
  soyad: string
}

type KayitliKullanici = {
  kullaniciAdi: string
  sifre: string
  ad: string
  soyad: string
}

const KULLANICILAR = db.kullanicilar as KayitliKullanici[]
const OTURUM_KEY = 'ariza-oturum'

export const DEMO_ADMIN = KULLANICILAR[0] ?? {
  kullaniciAdi: 'admin',
  sifre: '1234',
  ad: 'Selim',
  soyad: 'Karaca',
}

export function girisYap(kullaniciAdi: string, sifre: string) {
  const hesap = KULLANICILAR.find(
    (k) => k.kullaniciAdi === kullaniciAdi.trim().toLowerCase() && k.sifre === sifre,
  )
  if (!hesap) return null
  const oturum: Oturum = {
    kullaniciAdi: hesap.kullaniciAdi,
    ad: hesap.ad,
    soyad: hesap.soyad,
  }
  sessionStorage.setItem(OTURUM_KEY, JSON.stringify(oturum))
  return oturum
}

export function oturumuOku(): Oturum | null {
  try {
    const raw = sessionStorage.getItem(OTURUM_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Oturum
    const gecerli = KULLANICILAR.some((k) => k.kullaniciAdi === parsed.kullaniciAdi)
    if (!gecerli) {
      sessionStorage.removeItem(OTURUM_KEY)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function cikisYap() {
  sessionStorage.removeItem(OTURUM_KEY)
}
