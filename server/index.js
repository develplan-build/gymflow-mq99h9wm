const express = require('express')
const cors = require('cors')
const { createSupabaseAdmin } = require('./supabase')
const { registerStripeRoutes } = require('./stripe')
const { registerPayPalRoutes } = require('./paypal')
const { registerEmailRoutes } = require('./email')
const { registerStorageRoutes } = require('./storage')

const app = express()
app.use(cors())

registerStripeRoutes(app)

app.use(express.json({ limit: '12mb' }))

const supabase = createSupabaseAdmin()

const resources = {
  members: 'gym_members',
  subscriptions: 'gym_subscriptions',
  bookings: 'gym_bookings',
  workoutPlans: 'gym_workout_plans',
  invoices: 'gym_invoices',
  attendance: 'gym_attendance',
  documents: 'gym_documents',
  shifts: 'gym_shifts',
  notifications: 'gym_notifications',
  reports: 'gym_reports'
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, product: 'GymFlow', databaseConfigured: Boolean(supabase) })
})

app.get('/api/:resource', async (req, res) => {
  const resource = req.params.resource
  const table = resources[resource]
  if (!table) return res.status(404).json({ error: 'Risorsa non trovata' })
  if (!supabase) return res.json({ data: [], warning: 'Database non configurato' })
  const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  res.json({ data: data || [] })
})

app.post('/api/:resource', async (req, res) => {
  const resource = req.params.resource
  const table = resources[resource]
  if (!table) return res.status(404).json({ error: 'Risorsa non trovata' })
  if (!supabase) return res.status(503).json({ error: 'Database non configurato' })
  const { data, error } = await supabase.from(table).insert(req.body).select('*').single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json({ data })
})

app.patch('/api/:resource/:id', async (req, res) => {
  const resource = req.params.resource
  const table = resources[resource]
  if (!table) return res.status(404).json({ error: 'Risorsa non trovata' })
  if (!supabase) return res.status(503).json({ error: 'Database non configurato' })
  const { data, error } = await supabase.from(table).update(req.body).eq('id', req.params.id).select('*').single()
  if (error) return res.status(500).json({ error: error.message })
  res.json({ data })
})

app.delete('/api/:resource/:id', async (req, res) => {
  const resource = req.params.resource
  const table = resources[resource]
  if (!table) return res.status(404).json({ error: 'Risorsa non trovata' })
  if (!supabase) return res.status(503).json({ error: 'Database non configurato' })
  const { error } = await supabase.from(table).delete().eq('id', req.params.id)
  if (error) return res.status(500).json({ error: error.message })
  res.json({ ok: true })
})

app.get('/api/demo/seed', (req, res) => {
  res.json({
    members: [
      { id: 'demo-member-1', name: 'Giulia Bianchi', email: 'giulia@example.com', phone: '+39 333 000 1111', status: 'active', plan: 'Pro', joinedAt: '2026-01-05' },
      { id: 'demo-member-2', name: 'Marco Rossi', email: 'marco@example.com', phone: '+39 333 000 2222', status: 'trial', plan: 'Basic', joinedAt: '2026-01-08' }
    ],
    bookings: [
      { id: 'demo-booking-1', member: 'Giulia Bianchi', course: 'Functional Training', date: '2026-02-12', time: '18:00', status: 'confirmed' }
    ],
    invoices: [
      { id: 'demo-invoice-1', member: 'Marco Rossi', amount: 29, status: 'paid', dueDate: '2026-02-01' }
    ],
    notifications: [
      { id: 'demo-notification-1', title: 'Promemoria rinnovo', channel: 'email', status: 'sent', createdAt: '2026-02-01' }
    ]
  })
})

registerPayPalRoutes(app)
registerEmailRoutes(app)
registerStorageRoutes(app)

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Errore interno del server' })
})

app.listen(4000, '0.0.0.0', () => console.log('GymFlow backend su porta 4000'))
