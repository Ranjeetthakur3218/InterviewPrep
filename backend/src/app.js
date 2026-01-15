import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import multer from 'multer'
import authRoutes from './routes/auth.routes.js'
import resumeRoutes from './routes/resume.routes.js'
import interviewRoutes from './routes/interview.routes.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: false }))
app.use(express.json({ limit: '1mb' }))

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/resume', resumeRoutes)
app.use('/api/interview', interviewRoutes)

app.use((req, res, next) => {
  res.status(404).json({ error: 'NotFound' })
})

app.use((err, req, res, next) => {
  let status = err.status || 500
  let message = err.message || 'InternalServerError'

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      status = 400
      message = 'FileTooLarge'
    }
  }

  res.status(status).json({ error: message })
})

export default app
