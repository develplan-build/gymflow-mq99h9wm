import { FormEvent, useMemo, useRef, useState } from 'react'
import { useApp } from '../App'
import { Entity, pageConfigs } from '../product'

export function EntityPage({ entity }: { entity: Entity }) {
  const { data, addRecord, updateStatus, removeRecord, notify, sendEmail, paypalPay, uploadFile } = useApp()
  const cfg = pageConfigs[entity]
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Record<string, string>>({ status: cfg.statuses[0] })
  const fileRef = useRef<HTMLInputElement>(null)
  const rows = useMemo(() => data[entity].filter(r => {
    const text = Object.values(r).join(' ').toLowerCase()
    return text.includes(query.toLowerCase()) && (status === 'all' || r.status === status)
  }), [data, entity, query, status])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.name && cfg.fields.includes('name')) { notify('Inserisci un nome valido', 'bad'); return }
    addRecord(entity, { name: form.name || cfg.action, email: form.email, phone: form.phone, type: form.type, date: form.date, time: form.time, amount: form.amount ? Number(form.amount) : undefined, owner: form.owner, channel: form.channel, notes: form.notes, status: form.status || cfg.statuses[0] })
    setForm({ status: cfg.statuses[0] }); setOpen(false)
  }
  const exportRows = () => {
    if (!rows.length) { notify('Non ci sono record da esportare', 'warn'); return }
    const csv = ['name,status,owner,date,amount', ...rows.map(r => [r.name || '', r.status, r.owner || '', r.date || '', r.amount || ''].join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = entity + '.csv'; a.click(); URL.revokeObjectURL(a.href); notify('CSV esportato')
  }
  const contextual = () => {
    if (entity === 'notifications') sendEmail('cliente@example.com', 'Notifica GymFlow', '<strong>Messaggio demo</strong>')
    else if (entity === 'billing') paypalPay(29)
    else if (entity === 'documents') fileRef.current?.click()
    else notify('Azione operativa completata in locale')
  }
  const onFile = (file?: File) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => uploadFile(file.name, String(reader.result).split(',')[1] || '')
    reader.readAsDataURL(file)
  }
  return <section className="page"><div className="page-head"><div><span className="crumb">{cfg.crumb}</span><h1>{cfg.title}</h1></div><div className="actions"><button className="btn ghost" onClick={exportRows}>Esporta CSV</button><button className="btn ghost" onClick={contextual}>{entity === 'documents' ? 'Upload S3' : entity === 'billing' ? 'Crea pagamento' : entity === 'notifications' ? 'Invia test' : 'Azione rapida'}</button><button className="btn primary" onClick={() => setOpen(true)}>{cfg.action}</button></div></div>
    <input ref={fileRef} className="hidden-file" type="file" onChange={e => onFile(e.target.files?.[0])} />
    <div className="filters"><label>Cerca<input value={query} onChange={e => setQuery(e.target.value)} placeholder="Filtra tabella" /></label><label>Stato<select value={status} onChange={e => setStatus(e.target.value)}><option value="all">Tutti</option>{cfg.statuses.map(s => <option key={s} value={s}>{s}</option>)}</select></label><button className="btn ghost" onClick={() => { setQuery(''); setStatus('all'); notify('Filtri rimossi') }}>Reset filtri</button></div>
    {rows.length ? <div className="table-wrap"><table><thead><tr><th>Nome</th><th>Dettagli</th><th>Data</th><th>Stato</th><th>Azioni</th></tr></thead><tbody>{rows.map(r => <tr key={r.id}><td><b>{r.name || 'Record'}</b><small>{r.email || r.phone || r.type || r.channel || '—'}</small></td><td>{r.owner || r.notes || r.type || '—'}</td><td>{r.date || r.createdAt} {r.time || ''}</td><td><select className="status-select" value={r.status} onChange={e => updateStatus(entity, r.id, e.target.value)}>{cfg.statuses.map(s => <option key={s} value={s}>{s}</option>)}</select></td><td><button className="mini-btn" onClick={() => notify('Scheda aperta in modalità locale')}>Apri</button><button className="mini-btn danger" onClick={() => removeRecord(entity, r.id)}>Elimina</button></td></tr>)}</tbody></table></div> : <div className="empty"><b>{cfg.empty}</b><p>Usa il pulsante “{cfg.action}” per creare dati reali nella sessione locale.</p><button className="btn primary" onClick={() => setOpen(true)}>{cfg.action}</button></div>}
    {open && <div className="modal-backdrop" onClick={() => setOpen(false)}><form className="modal" onSubmit={submit} onClick={e => e.stopPropagation()}><h2>{cfg.action}</h2>{cfg.fields.map(f => <label key={f}>{label(f)}<input required={f === 'name'} type={f === 'email' ? 'email' : f === 'amount' ? 'number' : f === 'date' ? 'date' : f === 'time' ? 'time' : 'text'} value={form[f] || ''} onChange={e => setForm({ ...form, [f]: e.target.value })} placeholder={label(f)} /></label>)}<label>Stato<select value={form.status || cfg.statuses[0]} onChange={e => setForm({ ...form, status: e.target.value })}>{cfg.statuses.map(s => <option key={s} value={s}>{s}</option>)}</select></label><label>Note<textarea value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Note operative" /></label><div className="modal-actions"><button type="button" className="btn ghost" onClick={() => setOpen(false)}>Annulla</button><button className="btn primary">Salva</button></div></form></div>}
  </section>
}
function label(f: string) { return ({ name: 'Nome', email: 'Email', phone: 'Telefono', type: 'Tipologia', date: 'Data', time: 'Ora', amount: 'Importo', owner: 'Responsabile/cliente', channel: 'Canale' } as Record<string, string>)[f] || f }
