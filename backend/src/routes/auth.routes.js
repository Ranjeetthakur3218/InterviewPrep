import express from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import authenticate from '../middleware/auth.js'

const router = express.Router()

function generateToken(user) {
  const payload = { sub: user._id.toString(), email: user.email }
  const expiresIn = '1h'
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn })
}

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'MissingFields' })
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() }).lean()
  if (existing) {
    return res.status(409).json({ error: 'EmailInUse' })
  }

  const hashed = await bcrypt.hash(password, 10)
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password: hashed,
  })

  const token = generateToken(user)

  return res.status(201).json({
    user: { id: user._id.toString(), name: user.name, email: user.email },
    token,
  })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'MissingFields' })
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() })
  if (!user) {
    return res.status(401).json({ error: 'InvalidCredentials' })
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return res.status(401).json({ error: 'InvalidCredentials' })
  }

  const token = generateToken(user)

  return res.status(200).json({
    user: { id: user._id.toString(), name: user.name, email: user.email },
    token,
  })
})

router.get('/me', authenticate, async (req, res) => {
  const user = await User.findById(req.user.id).select('name email')
  if (!user) {
    return res.status(404).json({ error: 'UserNotFound' })
  }

  return res.status(200).json({
    user: { id: user._id.toString(), name: user.name, email: user.email },
  })
})

export default router

