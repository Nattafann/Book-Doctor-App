import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../../data');
const dataFile = path.join(dataDir, 'mediconnect.json');
let database;

const plusDays = (days, hour = 9) => {
  // Seed schedules are expressed in WIB (UTC+7), regardless of the host OS timezone.
  const jakartaNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const localDate = new Date(Date.UTC(jakartaNow.getUTCFullYear(), jakartaNow.getUTCMonth(), jakartaNow.getUTCDate() + days, hour, 0, 0));
  return new Date(localDate.getTime() - 7 * 60 * 60 * 1000).toISOString();
};

export async function initStore() {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(path.resolve(__dirname, '../../uploads'), { recursive: true });
  try {
    database = JSON.parse(await fs.readFile(dataFile, 'utf8'));
  } catch {
    const [patientHash, doctorHash, adminHash] = await Promise.all([
      bcrypt.hash('Fanata123!', 10),
      bcrypt.hash('Dokter123!', 10),
      bcrypt.hash('Admin123!', 10)
    ]);
    const patientId = randomUUID();
    const doctorUserId = randomUUID();
    const adminId = randomUUID();
    const doctorId = randomUUID();
    database = {
      users: [
        { id: patientId, fullName: 'Fanata Iwari Tiffara', email: 'fanata.tiffara@mediconnect.id', phone: '0812-0000-1122', passwordHash: patientHash, role: 'patient', createdAt: new Date().toISOString() },
        { id: doctorUserId, fullName: 'dr. Andini Putri', email: 'dr.andini@mediconnect.id', phone: '0813-0000-2233', passwordHash: doctorHash, role: 'doctor', doctorId, createdAt: new Date().toISOString() },
        { id: adminId, fullName: 'Administrator MediConnect', email: 'admin@mediconnect.id', phone: '021-555-0101', passwordHash: adminHash, role: 'admin', createdAt: new Date().toISOString() }
      ],
      doctors: [
        { id: doctorId, userId: doctorUserId, name: 'dr. Andini Putri, Sp.A', specialization: 'Dokter Anak', experience: 8, fee: 150000, location: 'Telanaipura, Kota Jambi', hospital: 'Klinik Sehat Keluarga', phone: '0813-0000-2233', schedule: 'Senin–Jumat, 09.00–14.00', about: 'Melayani konsultasi tumbuh kembang, imunisasi, dan kesehatan anak.', status: 'approved', rating: 4.9, initials: 'AP' },
        { id: randomUUID(), userId: null, name: 'dr. Bima Prakoso, Sp.PD', specialization: 'Penyakit Dalam', experience: 11, fee: 200000, location: 'Jambi Selatan, Kota Jambi', hospital: 'Klinik Pratama Sehat Sentosa', phone: '0812-0000-3344', schedule: 'Senin–Sabtu, 10.00–16.00', about: 'Konsultasi kesehatan dewasa, tekanan darah, diabetes, dan pencernaan.', status: 'approved', rating: 4.8, initials: 'BP' },
        { id: randomUUID(), userId: null, name: 'dr. Nadia Rahma, Sp.OG', specialization: 'Kebidanan & Kandungan', experience: 9, fee: 225000, location: 'Kota Baru, Kota Jambi', hospital: 'Klinik Ibu Sehat', phone: '0821-0000-4455', schedule: 'Senin–Jumat, 08.00–13.00', about: 'Konsultasi kesehatan ibu, kehamilan, dan kesehatan reproduksi.', status: 'approved', rating: 5.0, initials: 'NR' },
        { id: randomUUID(), userId: null, name: 'dr. Farhan Akbar, Sp.JP', specialization: 'Jantung & Pembuluh Darah', experience: 12, fee: 250000, location: 'Jelutung, Kota Jambi', hospital: 'Klinik Jantung Harmoni', phone: '0852-0000-5566', schedule: 'Selasa–Sabtu, 13.00–17.00', about: 'Pemeriksaan dan konsultasi kesehatan jantung serta pembuluh darah.', status: 'approved', rating: 4.9, initials: 'FA' },
        { id: randomUUID(), userId: null, name: 'drg. Siti Maharani, Sp.KG', specialization: 'Dokter Gigi', experience: 7, fee: 125000, location: 'Thehok, Kota Jambi', hospital: 'Klinik Gigi Senyum Ceria', phone: '0811-0000-6677', schedule: 'Senin–Sabtu, 09.00–15.00', about: 'Perawatan gigi umum, konsultasi kebersihan mulut, dan kesehatan gusi.', status: 'approved', rating: 4.8, initials: 'SM' },
        { id: randomUUID(), userId: null, name: 'dr. Dimas Saputra, Sp.S', specialization: 'Saraf', experience: 10, fee: 200000, location: 'Paal Merah, Kota Jambi', hospital: 'Klinik Neurologi Medika', phone: '0819-0000-7788', schedule: 'Senin–Kamis, 14.00–18.00', about: 'Konsultasi gangguan saraf, sakit kepala, dan pemulihan pascastroke.', status: 'approved', rating: 4.7, initials: 'DS' }
      ],
      appointments: [
        { id: randomUUID(), userId: patientId, doctorId, dateTime: plusDays(2, 10), reason: 'Konsultasi kesehatan rutin anak', document: null, status: 'confirmed', createdAt: new Date().toISOString() },
        { id: randomUUID(), userId: patientId, doctorId, dateTime: plusDays(6, 13), reason: 'Konsultasi kesehatan umum', document: null, status: 'pending', createdAt: new Date().toISOString() }
      ],
      doctorApplications: [],
      notifications: [
        { id: randomUUID(), userId: patientId, title: 'Selamat datang di MediConnect', message: 'Halo Fanata, temukan dokter dan atur jadwal konsultasimu dari satu tempat.', type: 'welcome', read: false, createdAt: new Date().toISOString() },
        { id: randomUUID(), userId: patientId, title: 'Janji temu dikonfirmasi', message: 'Jadwal konsultasi dengan dr. Andini Putri telah dikonfirmasi.', type: 'appointment', read: false, createdAt: new Date().toISOString() }
      ]
    };
    await saveStore();
  }
  return database;
}

export function getStore() {
  if (!database) throw new Error('Penyimpanan belum diinisialisasi.');
  return database;
}

export async function saveStore() {
  await fs.mkdir(dataDir, { recursive: true });
  const temp = `${dataFile}.tmp`;
  await fs.writeFile(temp, JSON.stringify(database, null, 2), 'utf8');
  await fs.rename(temp, dataFile);
}

export function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

export function notify(userId, title, message, type = 'general') {
  const item = { id: randomUUID(), userId, title, message, type, read: false, createdAt: new Date().toISOString() };
  getStore().notifications.unshift(item);
  return item;
}
