import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { getStore, saveStore, publicUser, notify } from '../lib/store.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, allowRoles('admin'));

router.get('/overview', (req, res) => {
  const db = getStore();
  const appointments = db.appointments.map((item) => {
    const patient = db.users.find((u) => u.id === item.userId);
    const doctor = db.doctors.find((d) => d.id === item.doctorId);
    return { ...item, patientName: patient?.fullName || 'Pasien', doctorName: doctor?.name || item.doctorNameSnapshot || 'Dokter' };
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({
    users: db.users.map(publicUser), doctors: db.doctors,
    applications: db.doctorApplications,
    appointments,
    stats: {
      users: db.users.filter((u) => u.role === 'patient').length,
      doctors: db.doctors.filter((d) => d.status === 'approved').length,
      pendingApplications: db.doctorApplications.filter((a) => a.status === 'pending').length,
      appointments: db.appointments.length
    }
  });
});

router.patch('/applications/:id', async (req, res) => {
  const db = getStore();
  const application = db.doctorApplications.find((item) => item.id === req.params.id);
  if (!application) return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
  if (application.status !== 'pending') return res.status(409).json({ message: 'Pengajuan ini sudah diproses.' });
  const status = req.body?.status;
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Pilih status disetujui atau ditolak.' });
  application.status = status;
  application.reviewedAt = new Date().toISOString();
  application.reviewedBy = req.user.id;
  if (status === 'approved') {
    const user = db.users.find((item) => item.id === application.userId);
    if (!user) return res.status(404).json({ message: 'Akun pemohon tidak ditemukan.' });
    const doctor = {
      id: randomUUID(), userId: user.id,
      name: `dr. ${user.fullName}`,
      specialization: application.specialization,
      experience: application.experience, fee: application.fee,
      location: application.location, hospital: application.hospital,
      phone: application.phone, schedule: application.schedule,
      about: application.about, status: 'approved', rating: 5.0,
      initials: user.fullName.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    };
    db.doctors.push(doctor);
    user.role = 'doctor';
    user.doctorId = doctor.id;
    notify(user.id, 'Pengajuan dokter disetujui', 'Selamat! Admin telah menyetujui pengajuan akun dokter Anda.', 'application');
    await saveStore();
    return res.json({ message: 'Pengajuan disetujui dan profil dokter telah diaktifkan.', application, doctor });
  }
  notify(application.userId, 'Pengajuan dokter belum disetujui', 'Admin belum dapat menyetujui pengajuan dokter Anda. Silakan hubungi pengelola untuk informasi lebih lanjut.', 'application');
  await saveStore();
  res.json({ message: 'Pengajuan ditolak.', application });
});

export default router;
