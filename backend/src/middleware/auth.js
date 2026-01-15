import jwt from 'jsonwebtoken'

function authenticate(req, res, next) {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET)
    req.user = { id: payload.sub, email: payload.email }
    return next()
  } catch (e) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
}

export default authenticate

