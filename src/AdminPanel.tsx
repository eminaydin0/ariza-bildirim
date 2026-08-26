import { useMemo, useState } from 'react'
import { durumSinifi, formatTarih } from './format'
import type { Sayfa } from './Layout'
import { talepGuncelle, talepSil, useTalepler } from './store'
import { DURUM_ETIKET, DURUMLAR, type ArizaTalebi, type Durum } from './types'

const FILTRELER: Array<{ id: 'hepsi' | Durum; etiket: string }> = [
  { id: 'hepsi', etiket: 'Tümü' },
  { id: 'alindi', etiket: 'Yeni' },
  { id: 'inceleniyor', etiket: 'İnceleniyor' },
  { id: 'islemde', etiket: 'İşlemde' },
  { id: 'cozuldu', etiket: 'Çözüldü' },
]

type Props = {
  sayfa: Sayfa
  talepId: string | null
  onSayfa: (sayfa: Sayfa) => void
  onTalepAc: (id: string) => void
}

function sayilar(talepler: ArizaTalebi[]) {
  return {
    toplam: talepler.length,
    yeni: talepler.filter((t) => t.durum === 'alindi').length,
    inceleniyor: talepler.filter((t) => t.durum === 'inceleniyor').length,
    islemde: talepler.filter((t) => t.durum === 'islemde').length,
    acik: talepler.filter((t) => t.durum !== 'cozuldu').length,
    cozuldu: talepler.filter((t) => t.durum === 'cozuldu').length,
  }
}

function silmeyiOnayla(id: string, adSoyad: string) {
  return window.confirm(`${id} — ${adSoyad} talebini silmek istiyor musunuz?`)
}

function TalepTablosu({
  liste,
  onAc,
}: {
  liste: ArizaTalebi[]
  onAc: (id: string) => void
}) {
  if (liste.length === 0) {
    return <p className="empty">Kayıt yok.</p>
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Kod</th>
            <th>Ad Soyad</th>
            <th>Telefon</th>
            <th>Durum</th>
            <th>Tarih</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {liste.map((t) => (
            <tr key={t.id} onClick={() => onAc(t.id)}>
              <td>{t.id}</td>
              <td>
                {t.ad} {t.soyad}
              </td>
              <td>{t.tel}</td>
              <td>
                <span className={durumSinifi(t.durum)}>{DURUM_ETIKET[t.durum]}</span>
              </td>
              <td>{formatTarih(t.olusturmaTarihi)}</td>
              <td>
                <button
                  type="button"
                  className="sil-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    if (silmeyiOnayla(t.id, `${t.ad} ${t.soyad}`)) talepSil(t.id)
                  }}
                >
                  Sil
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Ozet({ onTalepAc, onSayfa }: Pick<Props, 'onTalepAc' | 'onSayfa'>) {
  const talepler = useTalepler()
  const s = sayilar(talepler)
  const son = talepler.slice(0, 5)
  const bekleyen = talepler.filter((t) => t.durum !== 'cozuldu').slice(0, 5)

  return (
    <div className="panel">
      <div className="stats">
        <article>
          <span>Toplam</span>
          <strong>{s.toplam}</strong>
        </article>
        <article>
          <span>Bekleyen</span>
          <strong>{s.acik}</strong>
        </article>
        <article>
          <span>Yeni</span>
          <strong>{s.yeni}</strong>
        </article>
        <article>
          <span>Çözüldü</span>
          <strong>{s.cozuldu}</strong>
        </article>
      </div>

      <div className="split-grid">
        <section className="card">
          <div className="card-head">
            <h2>Son talepler</h2>
            <button type="button" className="text-btn" onClick={() => onSayfa('talepler')}>
              Tümü
            </button>
          </div>
          <TalepTablosu liste={son} onAc={onTalepAc} />
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Bekleyen işler</h2>
          </div>
          {bekleyen.length === 0 ? (
            <p className="empty">Bekleyen talep yok.</p>
          ) : (
            <ul className="plain-list">
              {bekleyen.map((t) => (
                <li key={t.id}>
                  <button type="button" className="row-btn" onClick={() => onTalepAc(t.id)}>
                    <span>
                      <strong>{t.id}</strong>
                      <small>
                        {t.ad} {t.soyad}
                      </small>
                    </span>
                    <span className={durumSinifi(t.durum)}>{DURUM_ETIKET[t.durum]}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

function Liste({ onTalepAc }: Pick<Props, 'onTalepAc'>) {
  const talepler = useTalepler()
  const [filtre, setFiltre] = useState<(typeof FILTRELER)[number]['id']>('hepsi')
  const liste = useMemo(
    () => (filtre === 'hepsi' ? talepler : talepler.filter((t) => t.durum === filtre)),
    [filtre, talepler],
  )

  return (
    <div className="panel">
      <div className="filters">
        {FILTRELER.map((f) => (
          <button
            key={f.id}
            type="button"
            className={filtre === f.id ? 'chip active' : 'chip'}
            onClick={() => setFiltre(f.id)}
          >
            {f.etiket}
          </button>
        ))}
      </div>
      <section className="card">
        <h2>Gelen talepler</h2>
        <TalepTablosu liste={liste} onAc={onTalepAc} />
      </section>
    </div>
  )
}

function Detay({ talepId, onSayfa }: Pick<Props, 'talepId' | 'onSayfa'>) {
  const talepler = useTalepler()
  const talep = talepler.find((t) => t.id === talepId)
  const [durum, setDurum] = useState<Durum>(talep?.durum ?? 'alindi')
  const [cozum, setCozum] = useState(talep?.cozum ?? '')
  const [kayitMesaji, setKayitMesaji] = useState('')

  if (!talep) {
    return (
      <section className="card">
        <p className="empty">Talep bulunamadı.</p>
        <button type="button" className="secondary" onClick={() => onSayfa('talepler')}>
          Listeye dön
        </button>
      </section>
    )
  }

  function kaydet() {
    if (!talepId) return
    talepGuncelle(talepId, durum, cozum.trim())
    setKayitMesaji('Güncelleme kaydedildi.')
  }

  function sil() {
    if (!talepId || !talep) return
    if (!silmeyiOnayla(talepId, `${talep.ad} ${talep.soyad}`)) return
    talepSil(talepId)
    onSayfa('talepler')
  }

  return (
    <div className="panel">
      <button type="button" className="text-btn" onClick={() => onSayfa('talepler')}>
        ← Taleplere dön
      </button>
      <div className="split-grid">
        <section className="card">
          <h2>{talep.id}</h2>
          <dl className="detail">
            <div>
              <dt>Ad Soyad</dt>
              <dd>
                {talep.ad} {talep.soyad}
              </dd>
            </div>
            <div>
              <dt>Telefon</dt>
              <dd>{talep.tel}</dd>
            </div>
            <div>
              <dt>TC</dt>
              <dd>{talep.tc}</dd>
            </div>
            <div>
              <dt>Durum</dt>
              <dd>
                <span className={durumSinifi(talep.durum)}>{DURUM_ETIKET[talep.durum]}</span>
              </dd>
            </div>
            <div className="full">
              <dt>Arıza açıklaması</dt>
              <dd>{talep.aciklama}</dd>
            </div>
            <div>
              <dt>Gönderim</dt>
              <dd>{formatTarih(talep.olusturmaTarihi)}</dd>
            </div>
            <div>
              <dt>Son güncelleme</dt>
              <dd>{formatTarih(talep.guncellemeTarihi)}</dd>
            </div>
          </dl>
        </section>

        <section className="card">
          <h2>Çözüm</h2>
          <label>
            Aşama
            <select value={durum} onChange={(e) => setDurum(e.target.value as Durum)}>
              {DURUMLAR.map((d) => (
                <option key={d} value={d}>
                  {DURUM_ETIKET[d]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Çözüm / not
            <textarea
              rows={6}
              value={cozum}
              onChange={(e) => setCozum(e.target.value)}
              placeholder="Yapılan işlemi yazın"
            />
          </label>
          <div className="actions">
            <button type="button" className="primary" onClick={kaydet}>
              Kaydet
            </button>
            <button type="button" className="danger" onClick={sil}>
              Talebi sil
            </button>
          </div>
          {kayitMesaji ? <p className="ok">{kayitMesaji}</p> : null}
        </section>
      </div>
    </div>
  )
}

function Rapor() {
  const talepler = useTalepler()
  const s = sayilar(talepler)
  const satirlar: Array<{ etiket: string; deger: number }> = [
    { etiket: 'Yeni', deger: s.yeni },
    { etiket: 'İnceleniyor', deger: s.inceleniyor },
    { etiket: 'İşlemde', deger: s.islemde },
    { etiket: 'Çözüldü', deger: s.cozuldu },
  ]
  const max = Math.max(s.toplam, 1)

  return (
    <div className="panel">
      <div className="stats three">
        <article>
          <span>Toplam talep</span>
          <strong>{s.toplam}</strong>
        </article>
        <article>
          <span>Açık</span>
          <strong>{s.acik}</strong>
        </article>
        <article>
          <span>Çözüm oranı</span>
          <strong>{s.toplam ? Math.round((s.cozuldu / s.toplam) * 100) : 0}%</strong>
        </article>
      </div>
      <section className="card">
        <h2>Durum dağılımı</h2>
        <div className="bars">
          {satirlar.map((satir) => (
            <div key={satir.etiket} className="bar-row">
              <span>{satir.etiket}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(satir.deger / max) * 100}%` }} />
              </div>
              <strong>{satir.deger}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export function AdminPanel({ sayfa, talepId, onSayfa, onTalepAc }: Props) {
  if (sayfa === 'detay') return <Detay key={talepId} talepId={talepId} onSayfa={onSayfa} />
  if (sayfa === 'rapor') return <Rapor />
  if (sayfa === 'talepler') return <Liste onTalepAc={onTalepAc} />
  return <Ozet onTalepAc={onTalepAc} onSayfa={onSayfa} />
}
