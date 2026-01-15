import mongoose from 'mongoose'

const uri = process.env.MONGO_URI

async function connectDB() {
  if (!uri) throw new Error('MONGO_URI is required')
  mongoose.set('strictQuery', true)
  await mongoose.connect(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 })
}

export default connectDB
