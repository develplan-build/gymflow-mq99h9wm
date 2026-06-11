const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')

function s3Client() {
  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY || !process.env.S3_BUCKET || !process.env.AWS_REGION) return null
  return new S3Client({ region: process.env.AWS_REGION, credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY } })
}

function registerStorageRoutes(app) {
  app.post('/api/upload', async (req, res) => {
    const client = s3Client()
    if (!client) return res.status(503).json({ error: 'AWS S3 non configurato' })
    const { fileName, contentType, base64 } = req.body || {}
    if (!fileName || !base64) return res.status(400).json({ error: 'fileName e base64 sono obbligatori' })
    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '-')
    const key = `gymflow/${Date.now()}-${safeName}`
    try {
      await client.send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key, Body: Buffer.from(base64, 'base64'), ContentType: contentType || 'application/octet-stream' }))
      const url = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`
      res.json({ url, key })
    } catch (error) {
      res.status(500).json({ error: error.message })
    }
  })
}

module.exports = { registerStorageRoutes }
