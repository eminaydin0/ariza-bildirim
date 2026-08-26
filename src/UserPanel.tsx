import { useState, type FormEvent } from 'react'
import type { Oturum } from './auth'
import { durumSinifi, formatTarih } from './format'
import type { Sayfa } from './Layout'
import { talepEkle, useTalepler } from './store'
import { DURUM_ETIKET, DURUMLAR } from './types'

type Props = {
  kullanici: Oturum
  sayfa: Sayfa
  talepId: string | null
  onSayfa: (sayfa: Sayfa) => void
  onTalepAc: (id: string) => void
}

export function UserPanel({ kullanici, sayfa, talepId, onSayfa, onTalepAc }: Props) {
  const talepler = useTalepler().filter((t) => t.tc === kullanici.tc)
  const acik = talepler.filter((t) => t.durum !== 'cozuldu')
  const son = talepler[0]

  if (sayfa === 'profil') {
    return (
      <section className="card form-card">
        <h2>Hesap bilgileri</h2>
        <p className="muted">Talepler bu bilgilerle kaydedilir.</p>
        <dl className="detail">
          <div>
            <dt>Ad Soyad</dt>
            <dd>
              {kullanici.ad} {kullanici.soyad}
            </dd>
          </div>
          <div>
            <dt>Kullanıcı adı</dt>
            <dd>{kullanici.kullaniciAdi}</dd>
          </div>
          <div>
            <dt>Telefon</dt>
            <dd>{kullanici.tel}</dd>
          </div>
          <div>
            <dt>TC</dt>
            <dd>{kullanici.tc}</dd>
          </div>
        </dl>
      </section>
    )
  }

  if (sayfa === 'detay') {
    const talep = talepler.find((t) => t.id === talepId)
    if (!talep) {
      return (
        <section className="card">
          <p className="empty">Talep bulunamadı.</p>
          <button type="button" className="secondary" onClick={() => onSayfa('takip')}>
            Taleplerime dön
          </button>
        </section>
      )
    }

    return (
      <div className="panel">
        <button type="button" className="text-btn" onClick={() => onSayfa('takip')}>
          ← Taleplerime dön
        </button>
        <section className="card">
          <header className="card-head">
            <h2>{talep.id}</h2>
            <span className={durumSinifi(talep.durum)}>{DURUM_ETIKET[talep.durum]}</span>
          </header>
          <p>{talep.aciklama}</p>
          <ol className="steps">
            {DURUMLAR.map((d) => (
              <li
                key={d}
                className={DURUMLAR.indexOf(d) <= DURUMLAR.indexOf(talep.durum) ? 'done' : undefined}
              >
                {DURUM_ETIKET[d]}
              </li>
            ))}
          </ol>
          {talep.cozum ? (
            <p className="cozum">
              <span>Yetkili notu</span>
              {talep.cozum}
            </p>
          ) : (
            <p className="muted">Henüz yetkili notu yok.</p>
          )}
          <small>Gönderim: {formatTarih(talep.olusturmaTarihi)}</small>
        </section>
      </div>
    )
  }

  if (sayfa === 'takip') {
    return (
      <div className="panel">
        <section className="card">
          <h2>Taleplerim</h2>
          <p className="muted">Bir talebe tıklayarak aşamasını görün.</p>
          {talepler.length === 0 ? (
            <p className="empty">Henüz bir talebiniz yok.</p>
          ) : (
            <ul className="plain-list">
              {talepler.map((t) => (
                <li key={t.id}>
                  <button type="button" className="row-btn" onClick={() => onTalepAc(t.id)}>
                    <span>
                      <strong>{t.id}</strong>
                      <small>{t.aciklama}</small>
                    </span>
                    <span className={durumSinifi(t.durum)}>{DURUM_ETIKET[t.durum]}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    )
  }

  if (sayfa === 'yeni') {
    return <YeniTalep kullanici={kullanici} onGonderildi={onTalepAc} />
  }

  return (
    <div className="panel">
      <section className="card">
        <h2>
          Merhaba, {kullanici.ad}
        </h2>
        <p className="muted">Açık taleplerinizi ve son durumunuzu buradan takip edin.</p>
        <div className="stats two">
          <article>
            <span>Toplam talebim</span>
            <strong>{talepler.length}</strong>
          </article>
          <article>
            <span>Açık talep</span>
            <strong>{acik.length}</strong>
          </article>
        </div>
        <div className="actions">
          <button type="button" className="primary" onClick={() => onSayfa('yeni')}>
            Yeni talep oluştur
          </button>
          <button type="button" className="secondary" onClick={() => onSayfa('takip')}>
            Taleplerim
          </button>
        </div>
      </section>

      {son ? (
        <section className="card">
          <div className="card-head">
            <h2>Son talep</h2>
            <button type="button" className="text-btn" onClick={() => onTalepAc(son.id)}>
              Detay
            </button>
          </div>
          <p>
            <strong>{son.id}</strong> — {son.aciklama}
          </p>
          <p className="muted" style={{ marginTop: 8 }}>
            Durum: {DURUM_ETIKET[son.durum]}
          </p>
        </section>
      ) : (
        <section className="card">
          <p className="empty">Henüz talep göndermediniz.</p>
        </section>
      )}
    </div>
  )
}

function YeniTalep({
  kullanici,
  onGonderildi,
}: {
  kullanici: Oturum
  onGonderildi: (id: string) => void
}) {
  const [aciklama, setAciklama] = useState('')
  const [hata, setHata] = useState('')
  const [kod, setKod] = useState('')

  function gonder(e: FormEvent) {
    e.preventDefault()
    const metin = aciklama.trim()
    if (metin.length < 10) {
      setHata('Arıza açıklamasını biraz daha detaylı yazın.')
      return
    }

    const yeni = talepEkle({
      ad: kullanici.ad,
      soyad: kullanici.soyad,
      tel: kullanici.tel,
      tc: kullanici.tc,
      aciklama: metin,
    })
    setKod(yeni.id)
    setAciklama('')
    setHata('')
    onGonderildi(yeni.id)
  }

  return (
    <section className="card form-card">
      <h2>Arıza talebi gönder</h2>
      <p className="muted">Kayıt olduktan sonra Taleplerim ekranından aşamayı izleyebilirsiniz.</p>
      <dl className="detail">
        <div>
          <dt>Ad Soyad</dt>
          <dd>
            {kullanici.ad} {kullanici.soyad}
          </dd>
        </div>
        <div>
          <dt>Telefon</dt>
          <dd>{kullanici.tel}</dd>
        </div>
        <div>
          <dt>TC</dt>
          <dd>{kullanici.tc}</dd>
        </div>
      </dl>
      <form className="form" onSubmit={gonder}>
        <label>
          Arıza açıklaması
          <textarea
            rows={6}
            value={aciklama}
            onChange={(e) => setAciklama(e.target.value)}
            placeholder="Arızayı kısaca anlatın"
          />
        </label>
        {hata ? <p className="error">{hata}</p> : null}
        <button type="submit" className="primary">
          Talep gönder
        </button>
        {kod ? (
          <p className="ok">
            Talebiniz alındı. Takip kodu: <strong>{kod}</strong>
          </p>
        ) : null}
      </form>
    </section>
  )
}
