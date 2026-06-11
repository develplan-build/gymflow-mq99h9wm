import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '../App'

export function Dashboard() {
  const { data, loadDemo, resetData, notify, addRecord } = useApp()
  const totals = Object.values(data).reduce((a, b) => a + b.length, 0)
  const revenue = data.billing.reduce((a, b) => a + (b.amount || 0), 0)
  const chart = [
    { name: 'CRM', value: data.members.length }, { name: 'Booking', value: data.bookings.length }, { name: 'Billing', value: data.billing.length }, { name: 'Workout', value: data.workouts.length }
  ]
  const trend = [{ d: 'Lun', v: 0 }, { d: 'Mar', v: data.bookings.length }, { d: 'Mer', v: data.members.length }, { d: 'Gio', v: totals }, { d: 'Ven', v: revenue }]
  return <section className="page"><div className="page-head"><div><span className="crumb">App / Dashboard</span><h1>Dashboard analytics</h1></div><div className="actions"><button className="btn ghost" onClick={() => notify('Export analytics disponibile collegando backend e storage', 'warn')}>Esporta</button><button className="btn ghost" onClick={resetData}>Azzera dati</button><button className="btn primary" onClick={loadDemo}>Carica dati demo</button></div></div>
    <div className="kpi-grid"><K label="Clienti" value={data.members.length} trend="CRM"/><K label="Prenotazioni" value={data.bookings.length} trend="Agenda"/><K label="Fatturato" value={'€' + revenue} trend="Billing"/><K label="Record totali" value={totals} trend="Ops"/></div>
    <div className="dash-grid"><article className="chart-card"><h3>Distribuzione moduli</h3><ResponsiveContainer width="100%" height={260}><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)"/><XAxis dataKey="name" stroke="#9ca3af"/><YAxis stroke="#9ca3af"/><Tooltip contentStyle={{ background: '#101010', border: '1px solid rgba(255,255,255,.12)', color: '#fff' }}/><Bar dataKey="value" fill="#06b6d4" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer></article><article className="chart-card"><h3>Trend operativo</h3><ResponsiveContainer width="100%" height={260}><AreaChart data={trend}><defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#a3e635" stopOpacity=".8"/><stop offset="100%" stopColor="#a3e635" stopOpacity="0"/></linearGradient></defs><XAxis dataKey="d" stroke="#9ca3af"/><YAxis stroke="#9ca3af"/><Tooltip contentStyle={{ background: '#101010', border: '1px solid rgba(255,255,255,.12)', color: '#fff' }}/><Area type="monotone" dataKey="v" stroke="#a3e635" fill="url(#g)"/></AreaChart></ResponsiveContainer></article></div>
    {totals === 0 && <div className="empty wide"><b>Nessun dato ancora</b><p>La piattaforma nasce pulita. Aggiungi un record o carica i dati demo locali.</p><button className="btn primary" onClick={() => addRecord('members', { name: 'Primo iscritto', email: 'cliente@example.com', phone: '+39', status: 'trial', type: 'Trial' })}>Aggiungi primo cliente</button></div>}
  </section>
}
function K({ label, value, trend }: { label: string; value: string | number; trend: string }) { return <article className="kpi"><span>{label}</span><b>{value}</b><em>{trend}</em></article> }
