import { useState, type FormEvent } from 'react'
import { durumSinifi, formatTarih, sadeceRakam } from './format'
import { talepEkle, useTalepler } from './store'
import { DURUM_ETIKET, DURUMLAR } from './types'

type Props = {
  onAdmin: () => void
}

const BOS = {
  ad: '',
  soyad: '',
  tel: '',
  tc: '',
  aciklama: '',
}

export function PublicPage({ onAdmin }: Props) {
  const talepler = useTalepler()
  const [sekme, setSekme] = useState<'form' | 'sorgula'>('form')
  const [form, setForm] = useState(BOS)
  const [hata, setHata] = useState('')
  const [kod, setKod] = useState('')
  const [sorguTc, setSorguTc] = useState('')
  const [takipTc, setTakipTc] = useState('')
  const [takipHata, setTakipHata] = useState('')

  const sonuc = talepler.filter((t) => t.tc === takipTc)

  function gonder(e: FormEvent) {
    e.preventDefault()
    const ad = form.ad.trim()
    const soyad = form.soyad.trim()
    const tel = sadeceRakam(form.tel)
    const tc = sadeceRakam(form.tc)
    const aciklama = form.aciklama.trim()

    if (!ad || !soyad) {
      setHata('Ad ve soyad gerekli.')
      return
    }
    if (tel.length < 10) {
      setHata('Telefon numarasını kontrol edin.')
      return
    }
    if (tc.length !== 11) {
      setHata('TC kimlik numarası 11 haneli olmalı.')
      return
    }
    if (aciklama.length < 10) {
      setHata('Arıza açıklamasını biraz daha detaylı yazın.')
      return
    }

    const yeni = talepEkle({ ad, soyad, tel, tc, aciklama })
    setKod(yeni.id)
    setTakipTc(tc)
    setSorguTc(tc)
    setForm(BOS)
    setHata('')
    setSekme('sorgula')
  }

  function sorgula(e: FormEvent) {
    e.preventDefault()
    const tc = sadeceRakam(sorguTc)
    if (tc.length !== 11) {
      setTakipHata('11 haneli TC kimlik numaranızı girin.')
      return
    }
    setTakipTc(tc)
    setTakipHata('')
  }

  return (
    <div className="site">
      <header className="site-nav">
        <div className="site-brand">
          <span className="logo-mark">AB</span>
          <strong>Arıza Bildirim</strong>
        </div>
        <nav>
          <button
            type="button"
            className={sekme === 'form' ? 'site-link active' : 'site-link'}
            onClick={() => setSekme('form')}
          >
            Arıza bildir
          </button>
          <button
            type="button"
            className={sekme === 'sorgula' ? 'site-link active' : 'site-link'}
            onClick={() => setSekme('sorgula')}
          >
            Talebimi sorgula
          </button>
          <button type="button" className="site-admin" onClick={onAdmin}>
            Yönetici girişi
          </button>
        </nav>
      </header>

      {sekme === 'form' ? (
        <main className="site-main">
          <section className="site-hero">
            <p className="eyebrow">Vatandaş bildirim</p>
            <h1>Arızanızı bildirin</h1>
            <p>Ad, soyad, telefon, TC ve arıza açıklamasını yazın. Talebiniz yetkili ekibe iletilir.</p>
          </section>

          <form className="site-form" onSubmit={gonder}>
            <div className="form-row">
              <label>
                Ad
                <input
                  value={form.ad}
                  onChange={(e) => setForm({ ...form, ad: e.target.value })}
                  autoComplete="given-name"
                />
              </label>
              <label>
                Soyad
                <input
                  value={form.soyad}
                  onChange={(e) => setForm({ ...form, soyad: e.target.value })}
                  autoComplete="family-name"
                />
              </label>
            </div>
            <label>
              Telefon
              <input
                value={form.tel}
                onChange={(e) => setForm({ ...form, tel: sadeceRakam(e.target.value).slice(0, 11) })}
                inputMode="numeric"
                autoComplete="tel"
                placeholder="05xxxxxxxxx"
              />
            </label>
            <label>
              TC kimlik no
              <input
                value={form.tc}
                onChange={(e) => setForm({ ...form, tc: sadeceRakam(e.target.value).slice(0, 11) })}
                inputMode="numeric"
                maxLength={11}
              />
            </label>
            <label>
              Arıza açıklaması
              <textarea
                rows={6}
                value={form.aciklama}
                onChange={(e) => setForm({ ...form, aciklama: e.target.value })}
                placeholder="Ne olduğunu, nerede olduğunu kısaca yazın"
              />
            </label>
            {hata ? <p className="error">{hata}</p> : null}
            <button type="submit" className="primary">
              Arıza bildir
            </button>
            {kod ? (
              <p className="ok">
                Talebiniz alındı. Takip kodunuz: <strong>{kod}</strong>
              </p>
            ) : null}
          </form>
        </main>
      ) : (
        <main className="site-main">
          <section className="site-hero">
            <p className="eyebrow">Sorgulama</p>
            <h1>Talebinizi takip edin</h1>
            <p>TC kimlik numaranızla bildiriminizin hangi aşamada olduğunu görün.</p>
            {kod ? (
              <p className="ok" style={{ marginTop: 12 }}>
                Talebiniz alındı. Takip kodunuz: <strong>{kod}</strong>
              </p>
            ) : null}
          </section>

          <form className="site-form" onSubmit={sorgula}>
            <label>
              TC kimlik no
              <input
                value={sorguTc}
                onChange={(e) => setSorguTc(sadeceRakam(e.target.value).slice(0, 11))}
                inputMode="numeric"
                maxLength={11}
              />
            </label>
            {takipHata ? <p className="error">{takipHata}</p> : null}
            <button type="submit" className="primary">
              Sorgula
            </button>
          </form>

          {takipTc && sonuc.length === 0 ? (
            <p className="empty">Bu TC ile kayıtlı talep bulunamadı.</p>
          ) : null}

          <div className="ticket-list public-tickets">
            {sonuc.map((t) => (
              <article key={t.id} className="ticket">
                <header>
                  <strong>{t.id}</strong>
                  <span className={durumSinifi(t.durum)}>{DURUM_ETIKET[t.durum]}</span>
                </header>
                <p>{t.aciklama}</p>
                <ol className="steps">
                  {DURUMLAR.map((d) => (
                    <li
                      key={d}
                      className={
                        DURUMLAR.indexOf(d) <= DURUMLAR.indexOf(t.durum) ? 'done' : undefined
                      }
                    >
                      {DURUM_ETIKET[d]}
                    </li>
                  ))}
                </ol>
                {t.cozum ? (
                  <p className="cozum">
                    <span>Yetkili notu</span>
                    {t.cozum}
                  </p>
                ) : null}
                <small>Gönderim: {formatTarih(t.olusturmaTarihi)}</small>
              </article>
            ))}
          </div>
        </main>
      )}
    </div>
  )
}
