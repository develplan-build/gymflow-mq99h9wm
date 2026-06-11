import { FormEvent, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useApp } from '../App'

export function Login({ googleReady }: { googleReady: boolean }) {
  const { setUser, notify } = useApp()
  const [email, setEmail] = useState('owner@gymflow.demo')
  const navigate = useNavigate(); const loc = useLocation(); const from = (loc.state as { from?: string } | null)?.from || '/app'
  const submit = (e: FormEvent) => { e.preventDefault(); setUser(email); notify('Accesso demo effettuato'); navigate(from) }
  const google = async () => {
    if (!googleReady || !supabase) { notify('Google Login si attiva configurando Supabase Auth nel README', 'warn'); return }
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/app' } })
    if (error) notify(error.message, 'bad')
  }
  return <main className="auth-screen"><section className="auth-card"><button className="brand" onClick={() => navigate('/')}>GymFlow</button><h1>Accedi alla control room</h1><p>Usa la modalità demo locale o collega Supabase per autenticazione Google reale.</p><form onSubmit={submit}><label>Email demo<input value={email} onChange={e => setEmail(e.target.value)} type="email" required /></label><button className="btn primary">Entra in demo</button></form><button className="btn ghost full" onClick={google}>Continua con Google</button><button className="link-btn" onClick={() => navigate('/')}>Torna alla landing</button></section></main>
}
