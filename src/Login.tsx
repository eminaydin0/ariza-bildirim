import { useState, type FormEvent } from 'react'
import { DEMO_HESAPLAR, girisYap, type Oturum } from './auth'

type Props = {
  onGiris: (oturum: Oturum) => void
}

export function Login({ onGiris }: Props) {
  const [kullaniciAdi, setKullaniciAdi] = useState('')
  const [sifre, setSifre] = useState('')
  const [hata, setHata] = useState('')

  function gonder(e: FormEvent) {
    e.preventDefault()
    const oturum = girisYap(kullaniciAdi, sifre)
    if (!oturum) {
      setHata('Kullanıcı adı veya şifre hatalı.')
      return
    }
    onGiris(oturum)
  }

  function demoGiris(ad: string, demoSifre: string) {
    const oturum = girisYap(ad, demoSifre)
    if (!oturum) {
      setHata('Demo giriş başarısız.')
      return
    }
    onGiris(oturum)
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <p className="brand">Arıza Bildirim</p>
        <h1>Giriş yap</h1>
        <p className="muted">Demo hesaplardan birini seçin veya bilgileri yazın.</p>

        <form className="form" onSubmit={gonder}>
          <label>
            Kullanıcı adı
            <input
              value={kullaniciAdi}
              onChange={(e) => setKullaniciAdi(e.target.value)}
              autoComplete="username"
            />
          </label>
          <label>
            Şifre
            <input
              type="password"
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          {hata ? <p className="error">{hata}</p> : null}
          <button type="submit" className="primary">
            Giriş yap
          </button>
        </form>

        <div className="demo-list">
          <p className="demo-title">Demo girişler</p>
          {DEMO_HESAPLAR.map((h) => (
            <button
              key={h.kullaniciAdi}
              type="button"
              className="demo-btn"
              onClick={() => demoGiris(h.kullaniciAdi, h.sifre)}
            >
              <span>
                {h.ad} {h.soyad}
                <small>{h.rol === 'admin' ? 'Admin' : 'Kullanıcı'}</small>
              </span>
              <code>
                {h.kullaniciAdi} / {h.sifre}
              </code>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
