import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { getStore, saveStore, publicUser, notify } from '../lib/store.js';
import { requireAuth, createToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res) => {
  const { fullName, email, password, phone } = req.body || {};
  if (!fullName?.trim() || !email?.trim() || !password) return res.status(400).json({ message: 'Nama, email, dan kata sandi wajib diisi.' });
  if (password.length < 8) return res.status(400).json({ message: 'Kata sandi minimal 8 karakter.' });
  const db = getStore();
  const normalizedEmail = email.trim().toLowerCase();
  if (db.users.some((user) => user.email === normalizedEmail)) return res.status(409).json({ message: 'Email sudah terdaftar. Silakan masuk.' });
  const user = {
    id: randomUUID(), fullName: fullName.trim(), email: normalizedEmail,
    phone: (phone || '').trim(), passwordHash: await bcrypt.hash(password, 10),
    role: 'patient', createdAt: new Date().toISOString()
  };
  db.users.push(user);
  notify(user.id, 'Akun berhasil dibuat', 'Selamat datang di MediConnect. Lengkapi profil dan temukan dokter yang sesuai.', 'welcome');
  await saveStore();
  return res.status(201).json({ message: 'Registrasi berhasil.', token: createToken(user), user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = getStore().users.find((item) => item.email === normalizedEmail);
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({ message: 'Email atau kata sandi tidak sesuai.' });
  }
  return res.json({ message: 'Berhasil masuk.', token: createToken(user), user: publicUser(user) });
});

router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

export default router;
