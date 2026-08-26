import { useState } from 'react'
import { AdminPanel } from './AdminPanel'
import { cikisYap, oturumuOku, type Oturum } from './auth'
import { Layout, type Sayfa } from './Layout'
import { Login } from './Login'
import { PublicPage } from './PublicPage'
import './App.css'

export default function App() {
  const [oturum, setOturum] = useState<Oturum | null>(() => oturumuOku())
  const [loginAcik, setLoginAcik] = useState(false)
  const [sayfa, setSayfa] = useState<Sayfa>('ozet')
  const [talepId, setTalepId] = useState<string | null>(null)

  function git(hedef: Sayfa) {
    setSayfa(hedef)
    if (hedef !== 'detay') setTalepId(null)
  }

  if (oturum) {
    return (
      <Layout
        oturum={oturum}
        sayfa={sayfa}
        onSayfa={git}
        onCikis={() => {
          cikisYap()
          setOturum(null)
          setLoginAcik(false)
          setSayfa('ozet')
          setTalepId(null)
        }}
      >
        <AdminPanel
          sayfa={sayfa}
          talepId={talepId}
          onSayfa={git}
          onTalepAc={(id) => {
            setTalepId(id)
            setSayfa('detay')
          }}
        />
      </Layout>
    )
  }

  if (loginAcik) {
    return (
      <Login
        onGiris={(yeni) => {
          setOturum(yeni)
          setLoginAcik(false)
          setSayfa('ozet')
        }}
        onGeri={() => setLoginAcik(false)}
      />
    )
  }

  return <PublicPage onAdmin={() => setLoginAcik(true)} />
}
