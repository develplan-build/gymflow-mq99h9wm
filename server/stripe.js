const express = require('express')
const Stripe = require('stripe')

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null
  return new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2024-06-20' })
}

function registerStripeRoutes(app) {
  app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const stripe = getStripe()
    if (!stripe) return res.status(503).json({ error: 'Stripe non configurato: aggiungi STRIPE_SECRET_KEY' })
    if (!process.env.STRIPE_WEBHOOK_SECRET) return res.status(503).json({ error: 'Stripe non configurato: aggiungi STRIPE_WEBHOOK_SECRET' })
    let event
    try {
      event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET)
    } catch (error) {
      return res.status(400).json({ error: `Webhook Stripe non valido: ${error.message}` })
    }
    if (event.type === 'checkout.session.completed') {
      console.log('Stripe checkout completed', event.data.object.id)
    }
    if (event.type === 'customer.subscription.deleted') {
      console.log('Stripe subscription deleted', event.data.object.id)
    }
    res.json({ received: true })
  })

  app.post('/api/checkout', async (req, res) => {
    const stripe = getStripe()
    if (!stripe) return res.status(503).json({ error: 'Stripe non configurato: aggiungi STRIPE_SECRET_KEY' })
    const { priceId, successUrl, cancelUrl, customerEmail } = req.body || {}
    if (!priceId) return res.status(400).json({ error: 'priceId obbligatorio' })
    try {
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        line_items: [{ price: priceId, quantity: 1 }],
        customer_email: customerEmail || undefined,
        success_url: successUrl || 'https://example.com/success',
        cancel_url: cancelUrl || 'https://example.com/cancel',
        allow_promotion_codes: true
      })
      res.json({ url: session.url, id: session.id })
    } catch (error) {
      res.status(500).json({ error: error.message })
    }
  })
}

module.exports = { registerStripeRoutes }
