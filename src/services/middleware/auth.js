import { verify } from 'jsonwebtoken'

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]

  if (!token) {
    return res.status(401).json({ message: 'مفيش توكن، لازم تسجلي دخول' })
  }

  try {
    const decoded = verify(token, process.env.SUPABASE_JWT_SECRET)
    req.userId = decoded.sub   // ده الـ user id من Supabase
    next()
  } catch (err) {
    return res.status(403).json({ message: 'التوكن مش صالح',err })
  }
}

export default authMiddleware