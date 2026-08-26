export type Rol = 'admin' | 'kullanici'

export type Oturum = {
  kullaniciAdi: string
  rol: Rol
  ad: string
  soyad: string
  tel: string
  tc: string
}

export const DEMO_HESAPLAR: Array<Oturum & { sifre: string }> = [
  {
    kullaniciAdi: 'admin',
    sifre: '1234',
    rol: 'admin',
    ad: 'Admin',
    soyad: 'Yetkili',
    tel: '',
    tc: '',
  },
  {
    kullaniciAdi: 'ahmet',
    sifre: '1234',
    rol: 'kullanici',
    ad: 'Ahmet',
    soyad: 'Yılmaz',
    tel: '05321234567',
    tc: '12345678901',
  },
  {
    kullaniciAdi: 'ayse',
    sifre: '1234',
    rol: 'kullanici',
    ad: 'Ayşe',
    soyad: 'Demir',
    tel: '05419876543',
    tc: '10987654321',
  },
]

const OTURUM_KEY = 'ariza-oturum'

export function girisYap(kullaniciAdi: string, sifre: string) {
  const hesap = DEMO_HESAPLAR.find(
    (h) => h.kullaniciAdi === kullaniciAdi.trim().toLowerCase() && h.sifre === sifre,
  )
  if (!hesap) return null
  const oturum: Oturum = {
    kullaniciAdi: hesap.kullaniciAdi,
    rol: hesap.rol,
    ad: hesap.ad,
    soyad: hesap.soyad,
    tel: hesap.tel,
    tc: hesap.tc,
  }
  sessionStorage.setItem(OTURUM_KEY, JSON.stringify(oturum))
  return oturum
}

export function oturumuOku(): Oturum | null {
  try {
    const raw = sessionStorage.getItem(OTURUM_KEY)
    if (!raw) return null
    return JSON.parse(raw) as Oturum
  } catch {
    return null
  }
}

export function cikisYap() {
  sessionStorage.removeItem(OTURUM_KEY)
}
