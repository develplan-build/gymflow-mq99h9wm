const sgMail = require('@sendgrid/mail')

async function sendEmail(to, subject, html) {
  if (!process.env.SENDGRID_API_KEY || !process.env.EMAIL_FROM) {
    const error = new Error('SendGrid non configurato')
    error.statusCode = 503
    throw error
  }
  sgMail.setApiKey(process.env.SENDGRID_API_KEY)
  return sgMail.send({ to, from: process.env.EMAIL_FROM, subject, html })
}

function registerEmailRoutes(app) {
  app.post('/api/email/send', async (req, res) => {
    const { to, subject, html } = req.body || {}
    if (!to || !subject || !html) return res.status(400).json({ error: 'to, subject e html sono obbligatori' })
    try {
      await sendEmail(to, subject, html)
      res.json({ ok: true })
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message })
    }
  })
}

module.exports = { sendEmail, registerEmailRoutes }
