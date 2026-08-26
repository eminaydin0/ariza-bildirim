export const DURUMLAR = [
  'alindi',
  'inceleniyor',
  'islemde',
  'cozuldu',
] as const

export type Durum = (typeof DURUMLAR)[number]

export type ArizaTalebi = {
  id: string
  ad: string
  soyad: string
  tel: string
  tc: string
  aciklama: string
  durum: Durum
  cozum: string
  olusturmaTarihi: string
  guncellemeTarihi: string
}

export const DURUM_ETIKET: Record<Durum, string> = {
  alindi: 'Talebiniz alındı',
  inceleniyor: 'İnceleniyor',
  islemde: 'İşleme alındı',
  cozuldu: 'Çözüldü',
}
