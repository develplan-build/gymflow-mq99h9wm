import React, { useState } from 'react'
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { HAS_BACKEND } from '../config'
import { useApp } from '../App'
import { navItems, pageConfigs, Entity } from '../product'
import { Dashboard } from './Dashboard'
import { EntityPage } from './EntityPage'

class PageBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) { super(props); this.state = { hasError: false } }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error: Error) { console.error('Page error', error) }
  render() {
    return this.state.hasError
      ? <section className="section-error"><h2>Si è verificato un problema in questa sezione</h2><p>Ricarica la pagina per tornare alla dashboard.</p><button className="btn primary" onClick={() => location.reload()}>Ricarica</button></section>
      : this.props.children
  }
}

export function Shell() {
  const { user, setUser, theme, setTheme, loadDemo, resetData, notify } = useApp()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [banner, setBanner] = useState(!HAS_BACKEND)
  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const current = navItems.find(i => location.pathname === i.to)?.label || 'Dashboard analytics'
  const logout = () => { setUser(null); notify('Sessione chiusa'); navigate('/') }

  return <div className="app-layout">
    <aside className={mobileOpen ? 'sidebar open' : 'sidebar'}>
      <button className="brand side-brand" onClick={() => { navigate('/app'); setMobileOpen(false) }}>GymFlow</button>
      <nav>{navItems.map(item => <NavLink key={item.to} to={item.to} end={item.to === '/app'} onClick={() => setMobileOpen(false)}>{item.label}</NavLink>)}</nav>
      <button className="btn ghost side-action" onClick={() => notify('Impostazioni avanzate disponibili collegando database e ruoli reali', 'warn')}>Impostazioni</button>
    </aside>
    {mobileOpen && <button className="scrim" aria-label="Chiudi menu" onClick={() => setMobileOpen(false)} />}
    <main className="workspace">
      <header className="app-header">
        <button className="hamb" onClick={() => setMobileOpen(true)} aria-label="Apri menu">☰</button>
        <div><span className="crumb">GymFlow / {current}</span><h1>{current}</h1></div>
        <div className="header-actions">
          <button className="btn ghost" onClick={theme === 'dark' ? () => setTheme('light') : () => setTheme('dark')}>{theme === 'dark' ? 'Tema chiaro' : 'Tema scuro'}</button>
          <button className="btn ghost" onClick={resetData}>Azzera dati</button>
          <button className="btn primary" onClick={loadDemo}>Carica dati demo</button>
          <div className="profile-wrap"><button className="avatar" onClick={() => setProfileOpen(v => !v)}>{(user || 'G').slice(0, 1).toUpperCase()}</button>{profileOpen && <div className="profile-menu"><b>{user}</b><button onClick={() => { notify('Preferenze profilo salvate in locale'); setProfileOpen(false) }}>Preferenze</button><button onClick={logout}>Esci</button></div>}</div>
        </div>
      </header>
      {banner && !HAS_BACKEND && <div className="demo-banner"><span>Modalità demo - i dati sono locali. Scarica il codice e segui il README per attivare backend, pagamenti e database reali.</span><button onClick={() => setBanner(false)} aria-label="Chiudi banner">×</button></div>}
      <Routes>
        <Route index element={<PageBoundary><Dashboard /></PageBoundary>} />
        {(Object.keys(pageConfigs) as Entity[]).map(entity => <Route key={entity} path={entity} element={<PageBoundary><EntityPage entity={entity} /></PageBoundary>} />)}
      </Routes>
    </main>
  </div>
}
