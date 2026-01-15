import 'dotenv/config'
import http from 'http'
import app from './src/app.js'
import connectDB from './src/config/db.js'

const PORT = process.env.PORT || 4000

async function start() {
  const server = http.createServer(app)
  const startTs = Date.now()
  server.listen(PORT, () => {
    const listenMs = Date.now() - startTs
    console.log(`Server listening on port ${PORT} in ${listenMs}ms`)
  })
  try {
    const dbStart = Date.now()
    await connectDB()
    console.log(`MongoDB connected in ${Date.now() - dbStart}ms`)
  } catch (e) {
    console.error('MongoDB connection_error', e.message)
  }
}

start()
