import { useState } from 'react'
import { AdminPanel } from './AdminPanel'
import { cikisYap, oturumuOku, type Oturum } from './auth'
import { Layout, type Sayfa } from './Layout'
import { Login } from './Login'
import { UserPanel } from './UserPanel'
import './App.css'

function baslangicSayfa(): Sayfa {
  return 'ozet'
}

export default function App() {
  const [oturum, setOturum] = useState<Oturum | null>(() => oturumuOku())
  const [sayfa, setSayfa] = useState<Sayfa>('ozet')
  const [talepId, setTalepId] = useState<string | null>(null)

  function git(hedef: Sayfa) {
    setSayfa(hedef)
    if (hedef !== 'detay') setTalepId(null)
  }

  function talepAc(id: string) {
    setTalepId(id)
    setSayfa('detay')
  }

  if (!oturum) {
    return (
      <Login
        onGiris={(yeni) => {
          setOturum(yeni)
          setSayfa(baslangicSayfa())
          setTalepId(null)
        }}
      />
    )
  }

  return (
    <Layout
      oturum={oturum}
      sayfa={sayfa}
      onSayfa={git}
      onCikis={() => {
        cikisYap()
        setOturum(null)
        setTalepId(null)
      }}
    >
      {oturum.rol === 'admin' ? (
        <AdminPanel sayfa={sayfa} talepId={talepId} onSayfa={git} onTalepAc={talepAc} />
      ) : (
        <UserPanel
          kullanici={oturum}
          sayfa={sayfa}
          talepId={talepId}
          onSayfa={git}
          onTalepAc={talepAc}
        />
      )}
    </Layout>
  )
}
