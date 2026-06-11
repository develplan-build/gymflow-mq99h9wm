const paypal = require('@paypal/checkout-server-sdk')

function paypalClient() {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_SECRET) return null
  const environment = new paypal.core.LiveEnvironment(process.env.PAYPAL_CLIENT_ID, process.env.PAYPAL_SECRET)
  return new paypal.core.PayPalHttpClient(environment)
}

function registerPayPalRoutes(app) {
  app.post('/api/paypal/create-order', async (req, res) => {
    const client = paypalClient()
    if (!client) return res.status(503).json({ error: 'PayPal non configurato' })
    const amount = Number(req.body.amount || 0)
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Importo non valido' })
    const request = new paypal.orders.OrdersCreateRequest()
    request.prefer('return=representation')
    request.requestBody({ intent: 'CAPTURE', purchase_units: [{ amount: { currency_code: 'EUR', value: amount.toFixed(2) } }] })
    try {
      const order = await client.execute(request)
      res.json({ id: order.result.id, status: order.result.status, links: order.result.links })
    } catch (error) {
      res.status(500).json({ error: error.message })
    }
  })

  app.post('/api/paypal/capture-order', async (req, res) => {
    const client = paypalClient()
    if (!client) return res.status(503).json({ error: 'PayPal non configurato' })
    if (!req.body.orderId) return res.status(400).json({ error: 'orderId obbligatorio' })
    const request = new paypal.orders.OrdersCaptureRequest(req.body.orderId)
    request.requestBody({})
    try {
      const capture = await client.execute(request)
      res.json({ status: capture.result.status, id: capture.result.id })
    } catch (error) {
      res.status(500).json({ error: error.message })
    }
  })
}

module.exports = { registerPayPalRoutes }
