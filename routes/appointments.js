import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getStore, saveStore, notify } from '../lib/store.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(__dirname, '../../uploads');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    cb(allowed.includes(file.mimetype) ? null : new Error('Format dokumen harus PDF, JPG, PNG, WEBP, atau DOCX.'), allowed.includes(file.mimetype));
  }
});

router.get('/', requireAuth, (req, res) => {
  const db = getStore();
  let rows = db.appointments;
  if (req.user.role === 'patient') rows = rows.filter((item) => item.userId === req.user.id);
  if (req.user.role === 'doctor') {
    const doctor = db.doctors.find((item) => item.userId === req.user.id);
    rows = rows.filter((item) => item.doctorId === doctor?.id);
  }
  const appointments = rows.map((item) => {
    const doctor = db.doctors.find((d) => d.id === item.doctorId);
    const patient = db.users.find((u) => u.id === item.userId);
    return { ...item, doctorName: doctor?.name || item.doctorNameSnapshot || 'Dokter', doctorSpecialization: doctor?.specialization || '', patientName: patient?.fullName || 'Pasien', patientPhone: patient?.phone || '' };
  }).sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  res.json({ appointments });
});

router.post('/', requireAuth, allowRoles('patient'), (req, res, next) => {
  upload.single('document')(req, res, (error) => error ? next(error) : next());
}, async (req, res) => {
  const { doctorId, date, time, reason } = req.body || {};
  const db = getStore();
  const doctor = db.doctors.find((item) => item.id === doctorId && item.status === 'approved');
  if (!doctor) {
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(404).json({ message: 'Dokter tidak ditemukan atau belum tersedia.' });
  }
  if (!date || !time || !reason?.trim()) {
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(400).json({ message: 'Tanggal, jam, dan keluhan singkat wajib diisi.' });
  }
  const dateTime = new Date(`${date}T${time}:00+07:00`);
  if (Number.isNaN(dateTime.getTime()) || dateTime <= new Date()) {
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(400).json({ message: 'Pilih tanggal dan waktu yang akan datang.' });
  }
  const collision = db.appointments.some((item) => item.doctorId === doctorId && item.dateTime === dateTime.toISOString() && !['rejected', 'cancelled'].includes(item.status));
  if (collision) {
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(409).json({ message: 'Jadwal tersebut sudah dipesan. Silakan pilih waktu lain.' });
  }
  const appointment = {
    id: randomUUID(), userId: req.user.id, doctorId, dateTime: dateTime.toISOString(),
    reason: String(reason).trim(), document: req.file ? { originalName: req.file.originalname, storedName: req.file.filename, mimeType: req.file.mimetype, size: req.file.size } : null,
    status: 'pending', createdAt: new Date().toISOString()
  };
  db.appointments.unshift(appointment);
  if (doctor.userId) notify(doctor.userId, 'Permintaan janji temu baru', `${req.user.fullName} mengajukan konsultasi pada ${date} pukul ${time}.`, 'appointment');
  notify(req.user.id, 'Permintaan janji temu terkirim', `Permintaan konsultasi dengan ${doctor.name} menunggu konfirmasi.`, 'appointment');
  await saveStore();
  res.status(201).json({ message: 'Permintaan janji temu berhasil dikirim.', appointment: { ...appointment, doctorName: doctor.name } });
});

router.patch('/:id/status', requireAuth, async (req, res) => {
  const db = getStore();
  const appointment = db.appointments.find((item) => item.id === req.params.id);
  if (!appointment) return res.status(404).json({ message: 'Janji temu tidak ditemukan.' });
  const requested = String(req.body?.status || '');
  const doctor = db.doctors.find((item) => item.id === appointment.doctorId);
  const isOwner = appointment.userId === req.user.id;
  const isAssignedDoctor = req.user.role === 'doctor' && doctor?.userId === req.user.id;
  if (req.user.role === 'patient') {
    if (!isOwner || requested !== 'cancelled' || !['pending', 'confirmed'].includes(appointment.status)) return res.status(403).json({ message: 'Janji temu ini tidak dapat dibatalkan dari akun Anda.' });
  } else if (req.user.role === 'doctor') {
    if (!isAssignedDoctor || !['confirmed', 'rejected', 'completed'].includes(requested)) return res.status(403).json({ message: 'Anda tidak dapat mengubah status janji temu ini.' });
  } else if (req.user.role === 'admin') {
    if (!['confirmed', 'rejected', 'completed', 'cancelled'].includes(requested)) return res.status(400).json({ message: 'Status tidak dikenal.' });
  }
  if (!['pending', 'confirmed', 'rejected', 'completed', 'cancelled'].includes(requested)) return res.status(400).json({ message: 'Status tidak dikenal.' });
  appointment.status = requested;
  appointment.updatedAt = new Date().toISOString();
  const statusLabel = { confirmed: 'dikonfirmasi', rejected: 'ditolak', completed: 'selesai', cancelled: 'dibatalkan' }[requested];
  notify(appointment.userId, 'Status janji temu diperbarui', `Janji temu Anda ${statusLabel}.`, 'appointment');
  if (doctor?.userId && doctor.userId !== req.user.id && requested === 'cancelled') notify(doctor.userId, 'Janji temu dibatalkan', 'Pasien membatalkan janji temu yang diajukan.', 'appointment');
  await saveStore();
  res.json({ message: `Status janji temu diperbarui menjadi ${statusLabel}.`, appointment });
});

router.get('/:id/document', requireAuth, (req, res) => {
  const db = getStore();
  const appointment = db.appointments.find((item) => item.id === req.params.id);
  if (!appointment?.document) return res.status(404).json({ message: 'Dokumen tidak ditemukan.' });
  const doctor = db.doctors.find((item) => item.id === appointment.doctorId);
  const allowed = req.user.role === 'admin' || appointment.userId === req.user.id || (req.user.role === 'doctor' && doctor?.userId === req.user.id);
  if (!allowed) return res.status(403).json({ message: 'Anda tidak memiliki akses ke dokumen ini.' });
  const filePath = path.join(uploadDir, appointment.document.storedName);
  if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File tidak tersedia di penyimpanan lokal.' });
  res.download(filePath, appointment.document.originalName);
});

export default router;
