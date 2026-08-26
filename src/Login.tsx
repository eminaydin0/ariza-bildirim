import { useState, type FormEvent } from 'react'
import { DEMO_ADMIN, girisYap, type Oturum } from './auth'

type Props = {
  onGiris: (oturum: Oturum) => void
  onGeri: () => void
}

export function Login({ onGiris, onGeri }: Props) {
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

  return (
    <div className="login-page">
      <div className="login-card">
        <p className="brand">Arıza Bildirim</p>
        <h1>Yönetici girişi</h1>
        <p className="muted">Admin paneline girmek için hesap bilgilerinizi yazın.</p>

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

        <button
          type="button"
          className="demo-btn"
          onClick={() => {
            setKullaniciAdi(DEMO_ADMIN.kullaniciAdi)
            setSifre(DEMO_ADMIN.sifre)
            setHata('')
          }}
        >
          <span>
            Demo hesap
            <small>Admin</small>
          </span>
          <code>
            {DEMO_ADMIN.kullaniciAdi} / {DEMO_ADMIN.sifre}
          </code>
        </button>

        <button type="button" className="text-btn login-back" onClick={onGeri}>
          ← Bildirim sayfasına dön
        </button>
      </div>
    </div>
  )
}
