import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initStore } from './lib/store.js';
import authRoutes from './routes/auth.js';
import doctorRoutes from './routes/doctors.js';
import appointmentRoutes from './routes/appointments.js';
import notificationRoutes from './routes/notifications.js';
import adminRoutes from './routes/admin.js';

const app = express();
const PORT = Number(process.env.PORT || 8000);
app.use(cors({ origin: ['http://127.0.0.1:5173', 'http://localhost:5173'] }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', app: 'MediConnect', mode: 'local-demo' }));
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Ukuran dokumen maksimal 5 MB.' });
  return res.status(400).json({ message: err.message || 'Terjadi kesalahan pada server.' });
});

await initStore();
app.listen(PORT, '127.0.0.1', () => console.log(`MediConnect API berjalan di http://127.0.0.1:${PORT}`));
