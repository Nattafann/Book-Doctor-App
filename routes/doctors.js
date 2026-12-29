import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { getStore, saveStore, notify } from '../lib/store.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', (req, res) => {
  const { search = '', specialization = '', location = '' } = req.query;
  const q = String(search).toLowerCase();
  const db = getStore();
  const doctors = db.doctors.filter((doctor) => doctor.status === 'approved')
    .filter((doctor) => !specialization || doctor.specialization === specialization)
    .filter((doctor) => !location || doctor.location.toLowerCase().includes(String(location).toLowerCase()))
    .filter((doctor) => !q || [doctor.name, doctor.specialization, doctor.hospital, doctor.location].join(' ').toLowerCase().includes(q));
  res.json({ doctors, specializations: [...new Set(db.doctors.filter((d) => d.status === 'approved').map((d) => d.specialization))] });
});

router.post('/apply', requireAuth, allowRoles('patient'), async (req, res) => {
  const db = getStore();
  if (db.doctorApplications.some((item) => item.userId === req.user.id && item.status === 'pending')) {
    return res.status(409).json({ message: 'Pengajuan Anda masih menunggu pemeriksaan admin.' });
  }
  if (db.doctors.some((item) => item.userId === req.user.id)) return res.status(409).json({ message: 'Akun Anda sudah terdaftar sebagai dokter.' });
  const { specialization, experience, fee, location, hospital, phone, schedule, about, strNumber } = req.body || {};
  if (![specialization, location, hospital, phone, schedule, strNumber].every((value) => String(value || '').trim())) {
    return res.status(400).json({ message: 'Lengkapi seluruh data wajib, termasuk nomor STR.' });
  }
  const application = {
    id: randomUUID(), userId: req.user.id, fullName: req.user.fullName,
    email: req.user.email, specialization: String(specialization).trim(),
    experience: Math.max(0, Number(experience) || 0), fee: Math.max(0, Number(fee) || 0),
    location: String(location).trim(), hospital: String(hospital).trim(),
    phone: String(phone).trim(), schedule: String(schedule).trim(),
    about: String(about || '').trim(), strNumber: String(strNumber).trim(),
    status: 'pending', createdAt: new Date().toISOString()
  };
  db.doctorApplications.unshift(application);
  db.users.filter((user) => user.role === 'admin').forEach((admin) => notify(admin.id, 'Pengajuan dokter baru', `${req.user.fullName} mengajukan pendaftaran sebagai dokter ${application.specialization}.`, 'application'));
  await saveStore();
  res.status(201).json({ message: 'Pengajuan berhasil dikirim dan menunggu persetujuan admin.', application });
});

export default router;
