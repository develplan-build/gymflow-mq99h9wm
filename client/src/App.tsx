import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { API_URL, HAS_BACKEND } from './config'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import { AppState, demoState, emptyState, Entity, RecordItem } from './product'
import { Landing, Login, Shell } from './pages'

export type Toast = { id: string; text: string; tone?: 'ok' | 'warn' | 'bad' }
type Ctx = {
  data: AppState; demo: boolean; user: string | null; theme: 'dark' | 'light'; toasts: Toast[]
  addRecord: (entity: Entity, item: Omit<RecordItem, 'id' | 'createdAt'>) => void
  updateStatus: (entity: Entity, id: string, status: string) => void
  removeRecord: (entity: Entity, id: string) => void
  loadDemo: () => void; resetData: () => void; notify: (text: string, tone?: Toast['tone']) => void
  setTheme: (t: 'dark' | 'light') => void; setUser: (u: string | null) => void
  checkout: (priceId: string) => Promise<void>; paypalPay: (amount: number) => Promise<void>; sendEmail: (to: string, subject: string, html: string) => Promise<void>; uploadFile: (name: string, base64: string) => Promise<void>
}
const AppContext = createContext<Ctx | null>(null)
export const useApp = () => { const ctx = useContext(AppContext); if (!ctx) throw new Error('AppContext missing'); return ctx }

class RouteBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) { super(props); this.state = { hasError: false } }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error: Error) { console.error(error) }
  render() { return this.state.hasError ? <section className="section-error"><h2>Si è verificato un problema in questa sezione</h2><button className="btn primary" onClick={() => location.reload()}>Ricarica</button></section> : this.props.children }
}

function Provider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppState>(() => emptyState())
  const [demo, setDemo] = useState(false)
  const [user, setUser] = useState<string | null>(() => localStorage.getItem('gymflow-user'))
  const [theme, setThemeState] = useState<'dark' | 'light'>(() => (localStorage.getItem('gymflow-theme') as 'dark' | 'light') || 'dark')
  const [toasts, setToasts] = useState<Toast[]>([])
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('gymflow-theme', theme) }, [theme])
  useEffect(() => { user ? localStorage.setItem('gymflow-user', user) : localStorage.removeItem('gymflow-user') }, [user])
  useEffect(() => { if (!supabase) return; supabase.auth.getSession().then(({ data }) => { if (data.session?.user?.email) setUser(data.session.user.email) }) }, [])
  const notify = (text: string, tone: Toast['tone'] = 'ok') => { const id = crypto.randomUUID(); setToasts(t => [...t, { id, text, tone }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200) }
  const addRecord = (entity: Entity, item: Omit<RecordItem, 'id' | 'createdAt'>) => { setData(s => ({ ...s, [entity]: [{ ...item, id: crypto.randomUUID(), createdAt: new Date().toISOString().slice(0, 10) }, ...s[entity]] })); notify('Elemento aggiunto con successo') }
  const updateStatus = (entity: Entity, id: string, status: string) => { setData(s => ({ ...s, [entity]: s[entity].map(r => r.id === id ? { ...r, status } : r) })); notify('Stato aggiornato') }
  const removeRecord = (entity: Entity, id: string) => { setData(s => ({ ...s, [entity]: s[entity].filter(r => r.id !== id) })); notify('Elemento rimosso') }
  const loadDemo = () => { setData(demoState()); setDemo(true); notify('Dati demo caricati in locale') }
  const resetData = () => { setData(emptyState()); setDemo(false); notify('Dati azzerati') }
  const setTheme = (t: 'dark' | 'light') => { setThemeState(t); notify(t === 'dark' ? 'Tema scuro attivo' : 'Tema chiaro attivo') }
  const checkout = async (priceId: string) => {
    if (!HAS_BACKEND) return notify('Checkout Stripe disponibile collegando il backend (vedi README)', 'warn')
    const res = await fetch(API_URL + '/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ priceId, successUrl: location.origin + '/app/billing', cancelUrl: location.origin + '/pricing' }) })
    const json = await res.json(); if (!res.ok) return notify(json.error || 'Checkout non disponibile', 'bad'); location.href = json.url
  }
  const paypalPay = async (amount: number) => {
    if (!HAS_BACKEND) return notify('PayPal si attiva collegando il backend (vedi README)', 'warn')
    const res = await fetch(API_URL + '/api/paypal/create-order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount }) })
    const json = await res.json(); res.ok ? notify('Ordine PayPal creato: ' + json.id) : notify(json.error || 'PayPal non disponibile', 'bad')
  }
  const sendEmail = async (to: string, subject: string, html: string) => {
    if (!HAS_BACKEND) return notify('Invio email/SMS richiede backend e SendGrid configurati', 'warn')
    const res = await fetch(API_URL + '/api/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to, subject, html }) })
    res.ok ? notify('Email inviata') : notify((await res.json()).error || 'Invio fallito', 'bad')
  }
  const uploadFile = async (name: string, base64: string) => {
    if (!HAS_BACKEND) return notify('Upload S3 richiede backend configurato', 'warn')
    const res = await fetch(API_URL + '/api/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: name, base64 }) })
    res.ok ? notify('File caricato su S3') : notify((await res.json()).error || 'Upload fallito', 'bad')
  }
  const value = useMemo(() => ({ data, demo, user, theme, toasts, addRecord, updateStatus, removeRecord, loadDemo, resetData, notify, setTheme, setUser, checkout, paypalPay, sendEmail, uploadFile }), [data, demo, user, theme, toasts])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

function Private({ children }: { children: React.ReactNode }) { const { user } = useApp(); const loc = useLocation(); return user ? <>{children}</> : <Navigate to="/login" replace state={{ from: loc.pathname }} /> }

export default function App() {
  return <Provider><BrowserRouter><Routes><Route path="/" element={<RouteBoundary><Landing /></RouteBoundary>} /><Route path="/pricing" element={<RouteBoundary><Landing jump="prezzi" /></RouteBoundary>} /><Route path="/login" element={<RouteBoundary><Login googleReady={isSupabaseConfigured} /></RouteBoundary>} /><Route path="/app/*" element={<Private><RouteBoundary><Shell /></RouteBoundary></Private>} /><Route path="*" element={<Navigate to="/" replace />} /></Routes><Toasts /></BrowserRouter></Provider>
}

function Toasts() { const { toasts } = useApp(); return <div className="toasts">{toasts.map(t => <div key={t.id} className={'toast ' + (t.tone || 'ok')}>{t.text}</div>)}</div> }
