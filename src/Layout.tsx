import type { ReactNode, SVGProps } from 'react'
import type { Oturum } from './auth'

export type Sayfa = 'ozet' | 'talepler' | 'detay' | 'rapor'

type Props = {
  oturum: Oturum
  sayfa: Sayfa
  onSayfa: (sayfa: Sayfa) => void
  onCikis: () => void
  children: ReactNode
}

type IconName = 'home' | 'inbox' | 'chart' | 'logout'

const MENU: Array<{ id: Exclude<Sayfa, 'detay'>; etiket: string; icon: IconName }> = [
  { id: 'ozet', etiket: 'Özet', icon: 'home' },
  { id: 'talepler', etiket: 'Talepler', icon: 'inbox' },
  { id: 'rapor', etiket: 'Rapor', icon: 'chart' },
]

const BASLIK: Record<Sayfa, string> = {
  ozet: 'Özet',
  talepler: 'Talepler',
  detay: 'Talep detayı',
  rapor: 'Rapor',
}

function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    ...props,
  }

  if (name === 'home') {
    return (
      <svg {...common}>
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
      </svg>
    )
  }
  if (name === 'inbox') {
    return (
      <svg {...common}>
        <path d="M4 13h4l2 3h4l2-3h4" />
        <path d="M4 13V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6l-3 7H7l-3-7Z" />
      </svg>
    )
  }
  if (name === 'chart') {
    return (
      <svg {...common}>
        <path d="M4 19h16" />
        <path d="M7 16v-5" />
        <path d="M12 16V8" />
        <path d="M17 16v-8" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  )
}

function basHarfler(ad: string, soyad: string) {
  return `${ad.charAt(0)}${soyad.charAt(0)}`.toUpperCase()
}

export function Layout({ oturum, sayfa, onSayfa, onCikis, children }: Props) {
  const aktif = sayfa === 'detay' ? 'talepler' : sayfa

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="logo-mark">AB</span>
          <div>
            <p className="brand">Arıza Bildirim</p>
            <span className="role-pill">Yönetici</span>
          </div>
        </div>

        <p className="nav-label">Menü</p>
        <nav className="sidebar-nav">
          {MENU.map((item) => (
            <button
              key={item.id}
              type="button"
              className={aktif === item.id ? 'side-link active' : 'side-link'}
              onClick={() => onSayfa(item.id)}
            >
              <Icon name={item.icon} />
              {item.etiket}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <span className="avatar">{basHarfler(oturum.ad, oturum.soyad)}</span>
            <div className="user-meta">
              <strong>
                {oturum.ad} {oturum.soyad}
              </strong>
              <small>{oturum.kullaniciAdi}</small>
            </div>
          </div>
          <button type="button" className="logout-btn" onClick={onCikis} title="Çıkış yap">
            <Icon name="logout" />
            <span>Çıkış</span>
          </button>
        </div>
      </aside>

      <div className="content">
        <header className="page-head">
          <div>
            <p className="crumb">Admin paneli</p>
            <h1>{BASLIK[sayfa]}</h1>
          </div>
        </header>
        <div className="page-body">{children}</div>
      </div>
    </div>
  )
}
