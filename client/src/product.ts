export type Entity = 'members' | 'bookings' | 'reports' | 'notifications' | 'billing' | 'calendar' | 'documents' | 'shifts' | 'center' | 'workouts'

export type RecordItem = {
  id: string
  name?: string
  email?: string
  phone?: string
  status: string
  type?: string
  date?: string
  time?: string
  amount?: number
  owner?: string
  notes?: string
  channel?: string
  createdAt: string
}

export type AppState = Record<Entity, RecordItem[]>

export const emptyState = (): AppState => ({
  members: [],
  bookings: [],
  reports: [],
  notifications: [],
  billing: [],
  calendar: [],
  documents: [],
  shifts: [],
  center: [],
  workouts: []
})

export const pageConfigs: Record<Entity, { title: string; crumb: string; action: string; empty: string; fields: string[]; statuses: string[] }> = {
  members: { title: 'CRM / Gestione clienti', crumb: 'App / CRM', action: 'Aggiungi iscritto', empty: 'Nessun cliente ancora — aggiungi il primo iscritto della palestra.', fields: ['name', 'email', 'phone', 'type'], statuses: ['active', 'trial', 'paused'] },
  bookings: { title: 'Prenotazioni / Booking', crumb: 'App / Booking', action: 'Nuova prenotazione', empty: 'Nessuna prenotazione ancora — pianifica il primo corso.', fields: ['name', 'owner', 'date', 'time'], statuses: ['confirmed', 'waiting', 'cancelled'] },
  reports: { title: 'Report e export PDF', crumb: 'App / Report', action: 'Crea report', empty: 'Nessun report generato — crea il primo report operativo.', fields: ['name', 'type', 'date'], statuses: ['ready', 'draft', 'exported'] },
  notifications: { title: 'Notifiche email/SMS', crumb: 'App / Messaggi', action: 'Invia notifica', empty: 'Nessuna campagna inviata — prepara il primo messaggio.', fields: ['name', 'channel', 'owner'], statuses: ['sent', 'scheduled', 'draft'] },
  billing: { title: 'Fatturazione automatica', crumb: 'App / Billing', action: 'Nuova fattura', empty: 'Nessuna fattura ancora — crea il primo addebito.', fields: ['name', 'owner', 'amount', 'date'], statuses: ['paid', 'pending', 'failed'] },
  calendar: { title: 'Calendario / Agenda', crumb: 'App / Agenda', action: 'Aggiungi evento', empty: 'Agenda vuota — aggiungi il primo evento.', fields: ['name', 'owner', 'date', 'time'], statuses: ['planned', 'done', 'moved'] },
  documents: { title: 'Documenti / File manager', crumb: 'App / Documenti', action: 'Carica file', empty: 'Nessun documento caricato — archivia il primo file.', fields: ['name', 'type', 'owner'], statuses: ['stored', 'review', 'signed'] },
  shifts: { title: 'Turni / Scheduling', crumb: 'App / Turni', action: 'Nuovo turno', empty: 'Nessun turno pianificato — assegna il primo trainer.', fields: ['name', 'owner', 'date', 'time'], statuses: ['assigned', 'open', 'covered'] },
  center: { title: 'Centro notifiche', crumb: 'App / Centro notifiche', action: 'Crea avviso', empty: 'Nessuna notifica interna — crea il primo avviso.', fields: ['name', 'type', 'owner'], statuses: ['new', 'read', 'archived'] },
  workouts: { title: 'Schede di allenamento', crumb: 'App / Workout', action: 'Nuova scheda', empty: 'Nessuna scheda ancora — crea il primo programma.', fields: ['name', 'owner', 'type'], statuses: ['active', 'draft', 'completed'] }
}

export const demoState = (): AppState => ({
  members: [
    { id: 'm1', name: 'Giulia Bianchi', email: 'giulia@example.com', phone: '+39 333 010101', status: 'active', type: 'Pro annuale', createdAt: '2026-02-01' },
    { id: 'm2', name: 'Marco Rossi', email: 'marco@example.com', phone: '+39 333 020202', status: 'trial', type: 'Basic mensile', createdAt: '2026-02-04' }
  ],
  bookings: [{ id: 'b1', name: 'Functional Training', owner: 'Giulia Bianchi', date: '2026-02-15', time: '18:00', status: 'confirmed', createdAt: '2026-02-10' }],
  reports: [{ id: 'r1', name: 'Frequenza settimanale', type: 'Attendance', date: '2026-02-12', status: 'ready', createdAt: '2026-02-12' }],
  notifications: [{ id: 'n1', name: 'Promemoria rinnovo', channel: 'email', owner: 'Marco Rossi', status: 'sent', createdAt: '2026-02-09' }],
  billing: [{ id: 'i1', name: 'Abbonamento Pro', owner: 'Giulia Bianchi', amount: 29, date: '2026-02-01', status: 'paid', createdAt: '2026-02-01' }],
  calendar: [{ id: 'c1', name: 'Pilates serale', owner: 'Sala 2', date: '2026-02-16', time: '19:00', status: 'planned', createdAt: '2026-02-11' }],
  documents: [{ id: 'd1', name: 'Certificato medico', type: 'PDF', owner: 'Giulia Bianchi', status: 'stored', createdAt: '2026-02-07' }],
  shifts: [{ id: 's1', name: 'Reception mattina', owner: 'Laura Ferri', date: '2026-02-17', time: '08:00', status: 'assigned', createdAt: '2026-02-10' }],
  center: [{ id: 'cn1', name: 'Manutenzione sala pesi', type: 'Operations', owner: 'Staff', status: 'new', createdAt: '2026-02-11' }],
  workouts: [{ id: 'w1', name: 'Forza total body', owner: 'Marco Rossi', type: 'Ipertrofia', status: 'active', createdAt: '2026-02-08' }]
})

export const navItems: Array<{ to: string; key: Entity | 'dashboard'; label: string }> = [
  { to: '/app', key: 'dashboard', label: 'Dashboard analytics' },
  { to: '/app/members', key: 'members', label: 'CRM clienti' },
  { to: '/app/bookings', key: 'bookings', label: 'Prenotazioni' },
  { to: '/app/reports', key: 'reports', label: 'Report PDF' },
  { to: '/app/notifications', key: 'notifications', label: 'Email/SMS' },
  { to: '/app/billing', key: 'billing', label: 'Fatturazione' },
  { to: '/app/calendar', key: 'calendar', label: 'Calendario' },
  { to: '/app/documents', key: 'documents', label: 'Documenti' },
  { to: '/app/shifts', key: 'shifts', label: 'Turni' },
  { to: '/app/center', key: 'center', label: 'Centro notifiche' }
]
