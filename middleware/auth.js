import jwt from 'jsonwebtoken';
import { getStore } from '../lib/store.js';

const secret = process.env.JWT_SECRET || 'mediconnect-local-demo-secret-change-this';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Silakan masuk untuk melanjutkan.' });
  try {
    const payload = jwt.verify(token, secret);
    const user = getStore().users.find((item) => item.id === payload.id);
    if (!user) return res.status(401).json({ message: 'Sesi tidak ditemukan. Silakan masuk kembali.' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Sesi berakhir atau tidak valid. Silakan masuk kembali.' });
  }
}

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses untuk tindakan ini.' });
    }
    next();
  };
}

export function createToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn: '7d' });
}
