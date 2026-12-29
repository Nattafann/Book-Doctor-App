import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowRight, ArrowUpRight, Bell, CalendarDays, Check, CheckCircle2,
  ChevronDown, ChevronRight, Clock3, FileText, Filter, Heart, HeartPulse, Home,
  LogIn, LogOut, Menu, MessageCircle, Search, ShieldCheck, Stethoscope, User,
  UserRound, Users, X, BriefcaseMedical, ClipboardList, MapPin, Star, Plus,
  UploadCloud, Download, CircleHelp, Sparkles, BadgeCheck, LayoutDashboard,
  CalendarCheck, UserPlus, Building2, Phone, Mail, LockKeyhole, AlertCircle
} from 'lucide-react';
import api, { getErrorMessage } from './api';

const money = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value || 0));
const dateLabel = (value, options = {}) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', ...options }).format(new Date(value));
const timeLabel = (value) => new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date(value));
const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'MC';
const todayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const statusNames = { pending: 'Menunggu', confirmed: 'Dikonfirmasi', rejected: 'Ditolak', completed: 'Selesai', cancelled: 'Dibatalkan', approved: 'Disetujui' };

function Brand({ light = false, compact = false }) {
  return <div className={`brand ${light ? 'brand-light' : ''}`}><span className="brand-mark"><HeartPulse size={21} strokeWidth={2.4} /></span>{!compact && <span>Medi<span>Connect</span></span>}</div>;
}

function Toast({ toast, onClose }) {
  if (!toast) return null;
  return <div className={`toast toast-${toast.type || 'success'}`}><span className="toast-icon">{toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}</span><span>{toast.message}</span><button onClick={onClose} aria-label="Tutup"><X size={16} /></button></div>;
}

function StatusPill({ status }) {
  return <span className={`status-pill status-${status}`}>{statusNames[status] || status}</span>;
}

function DoctorAvatar({ doctor, large = false }) {
  return <div className={`doctor-avatar ${large ? 'doctor-avatar-large' : ''}`}><span>{doctor.initials || initials(doctor.name)}</span><i><Stethoscope size={large ? 16 : 13} /></i></div>;
}

function Landing({ onLogin, onRegister }) {
  const specialties = [
    { icon: <BabyIcon />, name: 'Dokter Anak', copy: 'Tumbuh kembang dan kesehatan si kecil' },
    { icon: <HeartPulse size={22} />, name: 'Penyakit Dalam', copy: 'Kesehatan tubuh secara menyeluruh' },
    { icon: <UserRound size={22} />, name: 'Kebidanan & Kandungan', copy: 'Pendampingan kesehatan ibu' },
    { icon: <SmileIcon />, name: 'Dokter Gigi', copy: 'Perawatan gigi dan mulut' }
  ];
  return <div className="landing-page">
    <header className="landing-nav wrap">
      <Brand />
      <nav className="landing-links"><a href="#layanan">Layanan</a><a href="#cara-kerja">Cara Kerja</a><a href="#tentang">Tentang</a></nav>
      <div className="nav-actions"><button className="btn btn-ghost" onClick={onLogin}>Masuk</button><button className="btn btn-primary" onClick={onRegister}>Daftar Gratis <ArrowRight size={16} /></button></div>
    </header>
    <main>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> LAYANAN KESEHATAN DIGITAL</div>
          <h1>Perawatan yang tepat dimulai dari <em>dokter yang tepat.</em></h1>
          <p className="hero-lead">Cari dokter, pilih jadwal konsultasi, dan kelola janji temu kesehatanmu dengan lebih mudah dalam satu tempat.</p>
          <div className="hero-actions"><button className="btn btn-primary btn-lg" onClick={onRegister}>Mulai buat janji <ArrowRight size={18} /></button><button className="btn btn-outline btn-lg" onClick={onLogin}><PlayIcon /> Lihat dashboard</button></div>
          <div className="hero-proof"><div className="avatar-stack"><span>AP</span><span>BP</span><span>NR</span><span>+</span></div><div><strong>Temukan dokter sesuai kebutuhan</strong><small>Praktis, teratur, dan mudah diakses.</small></div></div>
        </div>
        <div className="hero-visual">
          <div className="visual-blob blob-one" /><div className="visual-blob blob-two" />
          <div className="hero-doctor-card"><div className="hero-card-top"><span className="mini-label"><span className="online-dot" /> DOKTER TERSEDIA</span><span className="round-icon"><Heart size={16} /></span></div>
            <div className="doctor-illustration"><div className="illustration-halo" /><div className="person-hair" /><div className="person-face"><div className="person-eye eye-left" /><div className="person-eye eye-right" /><div className="person-smile" /></div><div className="person-neck" /><div className="person-coat"><div className="coat-shirt" /><div className="coat-pocket"><Plus size={13} /></div></div><div className="stethoscope-art"><span /></div></div>
            <div className="hero-doctor-info"><div><strong>dr. Andini Putri, Sp.A</strong><span>Dokter Anak</span></div><div className="rating"><Star size={14} fill="currentColor" /> 4.9</div></div>
          </div>
          <div className="floating-note note-calendar"><span className="note-icon"><CalendarCheck size={19} /></span><span><strong>Jadwal teratur</strong><small>Atur konsultasi kapan saja</small></span><CheckCircle2 className="note-check" size={18} /></div>
          <div className="floating-note note-secure"><span className="secure-icon"><ShieldCheck size={19} /></span><span><strong>Data lebih terjaga</strong><small>Akses akun sesuai peran</small></span></div>
          <div className="hero-sparkle sparkle-one">✳</div><div className="hero-sparkle sparkle-two">✦</div>
        </div>
      </section>
      <section className="benefit-strip wrap" id="tentang"><div className="benefit-item"><span><Search size={20} /></span><div><strong>Temukan dokter</strong><small>Pilih berdasarkan spesialisasi</small></div></div><div className="benefit-item"><span><CalendarDays size={20} /></span><div><strong>Atur jadwal</strong><small>Pilih tanggal dan waktu</small></div></div><div className="benefit-item"><span><Bell size={20} /></span><div><strong>Pantau janji temu</strong><small>Terima pembaruan status</small></div></div></section>
      <section className="specialty-section wrap" id="layanan"><div className="section-heading"><div><span className="eyebrow">LAYANAN KAMI</span><h2>Temukan layanan sesuai kebutuhan</h2><p>Mulai dari konsultasi umum hingga layanan spesialis.</p></div><button className="text-link" onClick={onRegister}>Lihat semua dokter <ArrowRight size={16} /></button></div>
        <div className="specialty-grid">{specialties.map((item) => <button className="specialty-card" key={item.name} onClick={onRegister}><span className="specialty-icon">{item.icon}</span><strong>{item.name}</strong><small>{item.copy}</small><span className="specialty-arrow"><ArrowUpRight size={17} /></span></button>)}</div>
      </section>
      <section className="how-section" id="cara-kerja"><div className="wrap how-inner"><div className="how-intro"><span className="eyebrow">MUDAH DIGUNAKAN</span><h2>Langkah sederhana menuju konsultasi.</h2><p>Semua proses janji temu tersusun dengan jelas, dari pencarian dokter hingga konfirmasi jadwal.</p><button className="btn btn-primary" onClick={onRegister}>Buat akun sekarang <ArrowRight size={16} /></button></div><div className="how-steps"><div className="how-step"><span>01</span><div><strong>Buat akun pasien</strong><p>Daftar menggunakan nama dan email aktif.</p></div><UserPlus size={21} /></div><div className="how-step"><span>02</span><div><strong>Pilih dokter</strong><p>Gunakan filter spesialisasi dan lokasi.</p></div><Stethoscope size={21} /></div><div className="how-step"><span>03</span><div><strong>Ajukan jadwal</strong><p>Tentukan waktu dan kirim permintaan konsultasi.</p></div><CalendarCheck size={21} /></div><div className="how-step"><span>04</span><div><strong>Pantau konfirmasi</strong><p>Lihat status janji temu melalui dashboard.</p></div><Bell size={21} /></div></div></div></section>
      <section className="cta-section wrap"><div className="cta-panel"><div><span className="eyebrow">MULAI HARI INI</span><h2>Jadikan urusan janji temu lebih sederhana.</h2><p>Buat akun MediConnect dan kelola jadwal konsultasimu.</p></div><button className="btn btn-white btn-lg" onClick={onRegister}>Daftar sekarang <ArrowRight size={18} /></button><div className="cta-decoration">✳</div></div></section>
    </main>
    <footer className="landing-footer wrap"><Brand /><span>© {new Date().getFullYear()} MediConnect. Demo aplikasi pemesanan dokter.</span><span>Dirancang untuk akses lokal.</span></footer>
    <div className="demo-disclaimer">Data dokter dan fasilitas pada demo ini bersifat fiktif.</div>
  </div>;
}

function BabyIcon() { return <span className="emoji-icon">♧</span>; }
function SmileIcon() { return <span className="emoji-icon">☻</span>; }
function PlayIcon() { return <span className="play-icon">▶</span>; }

function AuthPage({ mode, onMode, onSuccess, onBack, showToast }) {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setForm(mode === 'login'
      ? { fullName: 'Fanata Iwari Tiffara', email: 'fanata.tiffara@mediconnect.id', password: '', phone: '' }
      : { fullName: '', email: '', password: '', phone: '' });
  }, [mode]);
  const change = (key) => (event) => setForm((old) => ({ ...old, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login' ? { email: form.email, password: form.password } : form;
      const { data } = await api.post(endpoint, payload);
      onSuccess(data);
    } catch (error) { showToast(getErrorMessage(error), 'error'); }
    finally { setLoading(false); }
  };
  return <div className="auth-page"><div className="auth-left"><button className="back-home" onClick={onBack}>← Kembali ke beranda</button><div className="auth-brand-wrap"><Brand light /><div className="auth-promo"><span className="auth-promo-icon"><HeartPulse size={27} /></span><h2>Jaga kesehatan dimulai dari langkah yang terencana.</h2><p>Temukan dokter, atur jadwal konsultasi, dan pantau setiap janji temu melalui MediConnect.</p><div className="auth-promo-line"><span /><span /><span /></div></div><div className="auth-left-foot">MediConnect · Layanan booking dokter</div></div></div>
    <div className="auth-right"><div className="auth-form-wrap"><div className="auth-mobile-brand"><Brand /></div><div className="auth-kicker">{mode === 'login' ? 'SELAMAT DATANG KEMBALI' : 'GABUNG BERSAMA KAMI'}</div><h1>{mode === 'login' ? 'Masuk ke akunmu' : 'Buat akun pasien'}</h1><p className="auth-subtitle">{mode === 'login' ? 'Masukkan email dan kata sandi untuk melanjutkan.' : 'Isi data singkat berikut untuk mulai menggunakan MediConnect.'}</p>
      <form className="auth-form" onSubmit={submit}>{mode === 'register' && <label>Nama lengkap<div className="input-wrap"><User size={18} /><input required value={form.fullName} onChange={change('fullName')} placeholder="Nama lengkap" /></div></label>}
        <label>Email<div className="input-wrap"><Mail size={18} /><input type="email" required value={form.email} onChange={change('email')} placeholder="nama@email.com" /></div></label>
        {mode === 'register' && <label>Nomor telepon<div className="input-wrap"><Phone size={18} /><input value={form.phone} onChange={change('phone')} placeholder="08xx xxxx xxxx" /></div></label>}
        <label>Kata sandi<div className="input-wrap"><LockKeyhole size={18} /><input type="password" required minLength={mode === 'register' ? 8 : 1} value={form.password} onChange={change('password')} placeholder={mode === 'register' ? 'Minimal 8 karakter' : 'Masukkan kata sandi'} /></div></label>
        {mode === 'login' && <div className="form-hint-row"><span>Gunakan akun demo untuk mencoba aplikasi.</span><span className="hint-lock"><ShieldCheck size={14} /> Login aman</span></div>}
        <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>{loading ? 'Memproses...' : mode === 'login' ? 'Masuk ke dashboard' : 'Buat akun'} <ArrowRight size={17} /></button>
      </form>
      {mode === 'login' && <div className="demo-login-box"><strong>Akun demo tersedia</strong><div><span>Pasien</span><code>fanata.tiffara@mediconnect.id</code><code>Fanata123!</code></div><small>Akun dokter dan admin tersedia di README project.</small></div>}
      <div className="auth-switch">{mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'} <button onClick={() => onMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Daftar sekarang' : 'Masuk'}</button></div><p className="auth-terms">Dengan melanjutkan, Anda menyetujui penggunaan aplikasi demo MediConnect secara lokal.</p>
    </div></div></div>;
}

function Sidebar({ user, section, setSection, onLogout, collapsed, setCollapsed }) {
  const patientItems = [
    { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard },
    { id: 'doctors', label: 'Cari Dokter', icon: Stethoscope },
    { id: 'appointments', label: 'Janji Temu', icon: CalendarDays },
    { id: 'notifications', label: 'Notifikasi', icon: Bell },
    { id: 'apply', label: 'Ajukan sebagai Dokter', icon: BriefcaseMedical }
  ];
  const doctorItems = [
    { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard },
    { id: 'appointments', label: 'Permintaan Janji', icon: CalendarDays },
    { id: 'notifications', label: 'Notifikasi', icon: Bell },
    { id: 'profile', label: 'Profil Praktik', icon: UserRound }
  ];
  const adminItems = [
    { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard },
    { id: 'applications', label: 'Pengajuan Dokter', icon: ClipboardList },
    { id: 'doctors', label: 'Data Dokter', icon: Stethoscope },
    { id: 'users', label: 'Data Pengguna', icon: Users },
    { id: 'appointments', label: 'Semua Janji Temu', icon: CalendarDays }
  ];
  const items = user.role === 'admin' ? adminItems : user.role === 'doctor' ? doctorItems : patientItems;
  return <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
    <div className="sidebar-brand-row"><Brand light compact={collapsed} /><button className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}><Menu size={18} /></button></div>
    {!collapsed && <div className="workspace-label">MENU UTAMA</div>}
    <nav className="side-nav">{items.map((item) => <button key={item.id} className={`side-link ${section === item.id ? 'active' : ''}`} onClick={() => setSection(item.id)} title={collapsed ? item.label : undefined}><item.icon size={19} /><span>{item.label}</span>{section === item.id && <i />}</button>)}</nav>
    {!collapsed && <div className="sidebar-help"><div className="help-icon"><CircleHelp size={20} /></div><strong>Butuh bantuan?</strong><p>Hubungi pengelola demo MediConnect.</p><button onClick={() => window.alert('Ini adalah aplikasi demo lokal MediConnect.')}>Pusat bantuan <ArrowUpRight size={14} /></button></div>}
    <div className="sidebar-user"><div className="user-avatar">{initials(user.fullName)}</div>{!collapsed && <div className="sidebar-user-info"><strong>{user.fullName}</strong><small>{user.role === 'admin' ? 'Administrator' : user.role === 'doctor' ? 'Dokter' : 'Pasien'}</small></div>}{!collapsed && <button className="logout-icon" onClick={onLogout} title="Keluar"><LogOut size={17} /></button>}</div>
    {collapsed && <button className="logout-icon collapsed-logout" onClick={onLogout} title="Keluar"><LogOut size={18} /></button>}
  </aside>;
}

function DashboardHeader({ user, title, subtitle, notificationCount, onNotifications }) {
  return <header className="dashboard-header"><div><div className="breadcrumb">MediConnect <ChevronRight size={13} /> <strong>{title}</strong></div><h1>{title}</h1><p>{subtitle}</p></div><div className="header-right"><button className="header-notification" onClick={onNotifications} title="Notifikasi"><Bell size={19} />{notificationCount > 0 && <i>{notificationCount}</i>}</button><div className="header-profile"><div className="user-avatar small-avatar">{initials(user.fullName)}</div><div><strong>{user.fullName}</strong><small>{user.role === 'admin' ? 'Administrator' : user.role === 'doctor' ? 'Dokter' : 'Pasien'}</small></div><ChevronDown size={15} /></div></div></header>;
}

function StatCard({ icon: Icon, label, value, foot, tone = 'blue' }) {
  return <div className="stat-card"><div className={`stat-icon stat-${tone}`}><Icon size={20} /></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{foot}</small></div></div>;
}

function PatientDashboard({ user, doctors, appointments, setSection, openBooking }) {
  const upcoming = appointments.filter((item) => ['pending', 'confirmed'].includes(item.status)).slice(0, 2);
  const waiting = appointments.filter((item) => item.status === 'pending').length;
  const complete = appointments.filter((item) => item.status === 'completed').length;
  return <div className="page-content">
    <section className="welcome-banner"><div className="welcome-text"><span className="welcome-chip"><Sparkles size={13} /> DASHBOARD PASIEN</span><h2>Halo, {user.fullName.split(' ')[0]}! <span>👋</span></h2><p>Semoga harimu menyenangkan. Ada yang bisa kami bantu untuk kebutuhan kesehatanmu hari ini?</p><div className="welcome-actions"><button className="btn btn-white" onClick={() => setSection('doctors')}>Cari dokter <ArrowRight size={16} /></button><button className="btn btn-glass" onClick={() => setSection('appointments')}>Lihat janji temu</button></div></div><div className="welcome-art"><div className="welcome-circle"><HeartPulse size={64} /></div><span className="art-cross cross-one">✚</span><span className="art-cross cross-two">✚</span><span className="art-dot" /></div></section>
    <div className="stats-grid"><StatCard icon={CalendarDays} label="Total janji temu" value={appointments.length} foot="Seluruh riwayat konsultasi" tone="blue" /><StatCard icon={Clock3} label="Menunggu konfirmasi" value={waiting} foot="Permintaan perlu ditinjau" tone="amber" /><StatCard icon={CheckCircle2} label="Konsultasi selesai" value={complete} foot="Janji temu yang telah selesai" tone="green" /></div>
    <section className="content-section"><div className="section-heading compact-heading"><div><h2>Dokter pilihan</h2><p>Temukan tenaga medis sesuai kebutuhanmu.</p></div><button className="text-link" onClick={() => setSection('doctors')}>Lihat semua <ArrowRight size={15} /></button></div><div className="doctor-grid">{doctors.slice(0, 3).map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} onBook={() => openBooking(doctor)} />)}</div></section>
    <section className="content-section"><div className="section-heading compact-heading"><div><h2>Jadwal mendatang</h2><p>Pantau konsultasi yang akan berlangsung.</p></div><button className="text-link" onClick={() => setSection('appointments')}>Semua janji temu <ArrowRight size={15} /></button></div>{upcoming.length ? <div className="upcoming-list">{upcoming.map((item) => <AppointmentRow key={item.id} appointment={item} />)}</div> : <EmptyState icon={CalendarDays} title="Belum ada jadwal" text="Buat janji temu dengan dokter untuk melihat jadwal di sini." action="Cari dokter" onAction={() => setSection('doctors')} />}</section>
  </div>;
}

function DoctorCard({ doctor, onBook }) {
  return <article className="doctor-card"><div className="doctor-card-head"><DoctorAvatar doctor={doctor} /><span className="availability"><i /> Tersedia</span></div><h3>{doctor.name}</h3><span className="doctor-specialty">{doctor.specialization}</span><div className="doctor-rating"><Star size={14} fill="currentColor" /> <strong>{Number(doctor.rating || 4.8).toFixed(1)}</strong><span>· {doctor.experience} tahun pengalaman</span></div><div className="doctor-location"><MapPin size={14} /> <span>{doctor.location}</span></div><div className="doctor-clinic"><Building2 size={14} /> <span>{doctor.hospital}</span></div><div className="doctor-card-bottom"><div><small>Biaya konsultasi</small><strong>{money(doctor.fee)}</strong></div><button className="btn btn-primary" onClick={onBook}>Buat janji <ArrowRight size={15} /></button></div></article>;
}

function DoctorDirectory({ doctors, specializations, onBook }) {
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [location, setLocation] = useState('');
  const filtered = doctors.filter((doctor) => (!specialization || doctor.specialization === specialization) && (!location || doctor.location.toLowerCase().includes(location.toLowerCase())) && (!search || [doctor.name, doctor.specialization, doctor.hospital, doctor.location].join(' ').toLowerCase().includes(search.toLowerCase())));
  return <div className="page-content"><div className="page-intro"><div><span className="eyebrow">DIREKTORI MEDIS</span><h2>Temukan dokter pilihanmu</h2><p>Pilih dokter berdasarkan spesialisasi, lokasi, dan informasi praktik.</p></div><div className="doctor-count"><strong>{filtered.length}</strong><span>dokter tersedia</span></div></div>
    <div className="filter-panel"><div className="search-input"><Search size={18} /><input placeholder="Cari nama dokter, klinik, atau layanan..." value={search} onChange={(e) => setSearch(e.target.value)} /></div><div className="filter-select"><Filter size={16} /><select value={specialization} onChange={(e) => setSpecialization(e.target.value)}><option value="">Semua spesialisasi</option>{specializations.map((s) => <option key={s}>{s}</option>)}</select></div><div className="filter-select"><MapPin size={16} /><select value={location} onChange={(e) => setLocation(e.target.value)}><option value="">Semua lokasi</option><option value="Jambi">Kota Jambi</option></select></div></div>
    {filtered.length ? <div className="doctor-grid directory-grid">{filtered.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} onBook={() => onBook(doctor)} />)}</div> : <EmptyState icon={Search} title="Dokter tidak ditemukan" text="Coba ubah kata kunci atau filter pencarian." />}
    <p className="demo-note"><ShieldCheck size={15} /> Profil dokter pada aplikasi ini adalah data contoh fiktif untuk keperluan demonstrasi.</p>
  </div>;
}

function AppointmentRow({ appointment, onCancel, onDownload }) {
  return <div className="appointment-row"><div className="appointment-date"><strong>{new Date(appointment.dateTime).getDate()}</strong><span>{new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date(appointment.dateTime))}</span></div><div className="appointment-main"><strong>{appointment.doctorName}</strong><span>{appointment.doctorSpecialization || 'Konsultasi kesehatan'} · {timeLabel(appointment.dateTime)} WIB</span><small>{appointment.reason}</small></div><div className="appointment-actions"><StatusPill status={appointment.status} />{appointment.document && <button className="icon-button" onClick={() => onDownload?.(appointment)} title="Unduh dokumen"><Download size={16} /></button>}{onCancel && ['pending', 'confirmed'].includes(appointment.status) && <button className="cancel-link" onClick={() => onCancel(appointment)}>Batalkan</button>}</div></div>;
}

function AppointmentsPage({ appointments, onCancel, onDownload, user }) {
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);
  return <div className="page-content"><div className="page-intro"><div><span className="eyebrow">RIWAYAT KONSULTASI</span><h2>{user.role === 'doctor' ? 'Kelola janji pasien' : 'Janji temu saya'}</h2><p>{user.role === 'doctor' ? 'Tinjau permintaan dan perbarui status konsultasi.' : 'Semua jadwal konsultasi dan status pemesananmu.'}</p></div><div className="doctor-count"><strong>{appointments.length}</strong><span>total data</span></div></div>
    <div className="tabs-row"><button className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>Semua <b>{appointments.length}</b></button>{['pending', 'confirmed', 'completed', 'rejected', 'cancelled'].map((s) => <button key={s} className={filter === s ? 'selected' : ''} onClick={() => setFilter(s)}>{statusNames[s]}</button>)}</div>
    {filtered.length ? <div className="appointment-list">{filtered.map((item) => <AppointmentRow key={item.id} appointment={item} onCancel={user.role === 'patient' ? onCancel : null} onDownload={onDownload} />)}</div> : <EmptyState icon={CalendarDays} title="Belum ada janji temu" text="Data janji temu pada kategori ini akan muncul di sini." />}
  </div>;
}

function BookingModal({ doctor, onClose, onBooked, showToast }) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:00');
  const [reason, setReason] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => { const old = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = old; }; }, []);
  const submit = async (event) => {
    event.preventDefault(); setLoading(true);
    try {
      const data = new FormData(); data.append('doctorId', doctor.id); data.append('date', date); data.append('time', time); data.append('reason', reason); if (file) data.append('document', file);
      await api.post('/appointments', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast('Permintaan janji temu berhasil dikirim.'); onBooked(); onClose();
    } catch (error) { showToast(getErrorMessage(error), 'error'); }
    finally { setLoading(false); }
  };
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className="modal-card"><div className="modal-head"><div><span className="eyebrow">BUAT JANJI TEMU</span><h2>Atur konsultasi</h2></div><button className="icon-button" onClick={onClose}><X size={19} /></button></div><div className="modal-doctor"><DoctorAvatar doctor={doctor} /><div><strong>{doctor.name}</strong><span>{doctor.specialization}</span><small>{doctor.hospital} · {money(doctor.fee)}</small></div></div><form className="modal-form" onSubmit={submit}><div className="form-grid"><label>Tanggal konsultasi<input type="date" min={todayString()} required value={date} onChange={(e) => setDate(e.target.value)} /></label><label>Waktu konsultasi<select value={time} onChange={(e) => setTime(e.target.value)}>{['08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00'].map((t) => <option key={t} value={t}>{t} WIB</option>)}</select></label></div><label>Keluhan atau tujuan konsultasi<textarea required rows="3" maxLength="500" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ceritakan singkat tujuan konsultasimu..." /></label><label className="upload-field"><span>Dokumen pendukung <small>(opsional, maks. 5 MB)</small></span><div className="upload-box"><UploadCloud size={21} /><span>{file ? file.name : 'Klik untuk memilih dokumen PDF, JPG, PNG, WEBP, DOCX'}</span><input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.docx" onChange={(e) => setFile(e.target.files?.[0] || null)} /></div></label><div className="modal-foot"><button type="button" className="btn btn-outline" onClick={onClose}>Kembali</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Mengirim...' : 'Kirim permintaan'} <ArrowRight size={16} /></button></div></form><p className="modal-disclaimer">Janji temu akan berstatus menunggu hingga dokter mengonfirmasi permintaan.</p></div></div>;
}

function ApplyDoctorPage({ user, onSubmitted, showToast }) {
  const [form, setForm] = useState({ specialization: 'Dokter Umum', experience: '1', fee: '150000', location: 'Kota Jambi', hospital: '', phone: user.phone || '', schedule: 'Senin–Jumat, 09.00–15.00', about: '', strNumber: '' });
  const [loading, setLoading] = useState(false);
  const update = (key) => (e) => setForm((old) => ({ ...old, [key]: e.target.value }));
  const submit = async (e) => { e.preventDefault(); setLoading(true); try { await api.post('/doctors/apply', form); showToast('Pengajuan berhasil dikirim ke admin.'); onSubmitted(); } catch (error) { showToast(getErrorMessage(error), 'error'); } finally { setLoading(false); } };
  return <div className="page-content"><div className="page-intro"><div><span className="eyebrow">KEMITRAAN TENAGA MEDIS</span><h2>Ajukan sebagai dokter</h2><p>Lengkapi informasi praktik untuk ditinjau oleh administrator MediConnect.</p></div><div className="application-badge"><ShieldCheck size={18} /><span>Perlu verifikasi admin</span></div></div><div className="application-layout"><div className="application-info"><div className="app-info-icon"><BriefcaseMedical size={25} /></div><h3>Bergabung sebagai mitra dokter</h3><p>Profil dokter baru akan ditampilkan pada direktori setelah pengajuan disetujui oleh administrator.</p><ul><li><CheckCircle2 size={16} /> Data profil dan praktik diperiksa admin.</li><li><CheckCircle2 size={16} /> Nomor STR diperlukan untuk proses verifikasi.</li><li><CheckCircle2 size={16} /> Anda akan mendapat notifikasi keputusan.</li></ul><div className="app-info-note"><AlertCircle size={16} /><span>Form ini hanya simulasi pengajuan pada aplikasi demo lokal, bukan proses registrasi tenaga medis resmi.</span></div></div>
    <form className="form-card application-form" onSubmit={submit}><div className="form-card-title"><div><h3>Informasi profesional</h3><p>Data akun: {user.fullName} · {user.email}</p></div><span className="required-note">* Wajib diisi</span></div><div className="form-grid"><label>Spesialisasi<select value={form.specialization} onChange={update('specialization')}>{['Dokter Umum','Dokter Anak','Penyakit Dalam','Kebidanan & Kandungan','Dokter Gigi','Saraf','Jantung & Pembuluh Darah','Kulit dan Kelamin','Mata','THT'].map((x) => <option key={x}>{x}</option>)}</select></label><label>Pengalaman (tahun)<input type="number" min="0" max="60" required value={form.experience} onChange={update('experience')} /></label><label>Biaya konsultasi (Rp)<input type="number" min="0" required value={form.fee} onChange={update('fee')} /></label><label>Nomor STR<input required value={form.strNumber} onChange={update('strNumber')} placeholder="Nomor STR" /></label><label>Lokasi praktik<input required value={form.location} onChange={update('location')} placeholder="Kecamatan, Kota" /></label><label>Nama klinik / fasilitas<input required value={form.hospital} onChange={update('hospital')} placeholder="Nama tempat praktik" /></label><label>Nomor telepon praktik<input required value={form.phone} onChange={update('phone')} placeholder="08xx xxxx xxxx" /></label><label>Jadwal praktik<input required value={form.schedule} onChange={update('schedule')} placeholder="Senin–Jumat, 09.00–15.00" /></label></div><label>Deskripsi layanan<textarea rows="3" value={form.about} onChange={update('about')} placeholder="Jelaskan layanan dan fokus praktik Anda..." /></label><div className="form-submit-row"><span>Pastikan informasi yang dimasukkan benar.</span><button className="btn btn-primary" disabled={loading}>{loading ? 'Mengirim...' : 'Kirim pengajuan'} <ArrowRight size={16} /></button></div></form></div></div>;
}

function NotificationsPage({ notifications, onReadAll }) {
  return <div className="page-content"><div className="page-intro"><div><span className="eyebrow">PEMBARUAN AKUN</span><h2>Notifikasi</h2><p>Informasi terbaru terkait akun dan aktivitas janji temu.</p></div><button className="btn btn-outline" onClick={onReadAll}>Tandai semua dibaca <Check size={16} /></button></div><div className="notification-list">{notifications.length ? notifications.map((item) => <div className={`notification-item ${item.read ? 'is-read' : ''}`} key={item.id}><span className={`notification-icon ${item.type}`}><Bell size={18} /></span><div><strong>{item.title}</strong><p>{item.message}</p><small>{dateLabel(item.createdAt, { hour: '2-digit', minute: '2-digit' })}</small></div>{!item.read && <i className="unread-dot" />}</div>) : <EmptyState icon={Bell} title="Belum ada notifikasi" text="Pembaruan akun dan janji temu akan tampil di halaman ini." />}</div></div>;
}

function DoctorProfilePage({ user, appointments }) {
  const doctorAppointments = appointments.length;
  return <div className="page-content"><div className="page-intro"><div><span className="eyebrow">PROFIL PRAKTIK</span><h2>Informasi akun dokter</h2><p>Ringkasan informasi akun dokter yang sedang digunakan.</p></div><span className="application-badge"><BadgeCheck size={18} /> Akun dokter aktif</span></div><div className="profile-card"><div className="profile-card-top"><div className="user-avatar profile-avatar">{initials(user.fullName)}</div><div><h3>{user.fullName.startsWith('dr.') ? user.fullName : `dr. ${user.fullName}`}</h3><span>Dokter terdaftar MediConnect</span></div><StatusPill status="approved" /></div><div className="profile-data-grid"><div><small>Nama lengkap</small><strong>{user.fullName}</strong></div><div><small>Email</small><strong>{user.email}</strong></div><div><small>Nomor telepon</small><strong>{user.phone || 'Belum diisi'}</strong></div><div><small>Total janji temu</small><strong>{doctorAppointments}</strong></div></div><div className="profile-warning"><ShieldCheck size={18} /><span>Pastikan informasi praktik dan legalitas profesi selalu sesuai dengan data resmi. Demo ini tidak melakukan verifikasi STR secara eksternal.</span></div></div></div>;
}

function AdminDashboard({ data, setSection }) {
  const stats = data?.stats || {};
  const pending = (data?.applications || []).filter((a) => a.status === 'pending').slice(0, 3);
  const recent = (data?.appointments || []).slice(0, 4);
  return <div className="page-content"><section className="admin-welcome"><div><span className="welcome-chip"><ShieldCheck size={13} /> PANEL ADMINISTRATOR</span><h2>Selamat datang, Admin.</h2><p>Pantau aktivitas MediConnect dan kelola pengajuan tenaga medis.</p></div><div className="admin-welcome-icon"><Activity size={50} /></div></section><div className="stats-grid admin-stats"><StatCard icon={Users} label="Pengguna pasien" value={stats.users || 0} foot="Akun terdaftar" tone="blue" /><StatCard icon={Stethoscope} label="Dokter aktif" value={stats.doctors || 0} foot="Profil disetujui" tone="green" /><StatCard icon={ClipboardList} label="Pengajuan menunggu" value={stats.pendingApplications || 0} foot="Perlu ditinjau" tone="amber" /><StatCard icon={CalendarDays} label="Total janji temu" value={stats.appointments || 0} foot="Seluruh pemesanan" tone="violet" /></div>
    <div className="admin-grid"><section className="content-section panel-section"><div className="section-heading compact-heading"><div><h2>Pengajuan dokter terbaru</h2><p>Permintaan yang menunggu persetujuan.</p></div><button className="text-link" onClick={() => setSection('applications')}>Lihat semua <ArrowRight size={15} /></button></div>{pending.length ? pending.map((item) => <div className="admin-list-row" key={item.id}><div className="user-avatar">{initials(item.fullName)}</div><div><strong>{item.fullName}</strong><span>{item.specialization} · {item.location}</span></div><StatusPill status={item.status} /></div>) : <div className="small-empty">Tidak ada pengajuan baru.</div>}</section>
      <section className="content-section panel-section"><div className="section-heading compact-heading"><div><h2>Aktivitas terbaru</h2><p>Janji temu yang masuk ke sistem.</p></div><button className="text-link" onClick={() => setSection('appointments')}>Lihat semua <ArrowRight size={15} /></button></div>{recent.length ? recent.map((item) => <div className="admin-activity" key={item.id}><span className="activity-dot" /><div><strong>{item.patientName}</strong><span>{item.doctorName}</span><small>{dateLabel(item.dateTime)} · {timeLabel(item.dateTime)}</small></div><StatusPill status={item.status} /></div>) : <div className="small-empty">Belum ada aktivitas.</div>}</section></div>
  </div>;
}

function AdminApplications({ applications, onReview }) {
  const [filter, setFilter] = useState('pending');
  const rows = applications.filter((item) => filter === 'all' || item.status === filter);
  return <div className="page-content"><div className="page-intro"><div><span className="eyebrow">VERIFIKASI TENAGA MEDIS</span><h2>Pengajuan dokter</h2><p>Tinjau informasi profesional sebelum mengaktifkan profil dokter.</p></div><span className="doctor-count"><strong>{applications.filter((a) => a.status === 'pending').length}</strong><span>menunggu</span></span></div><div className="tabs-row"><button className={filter === 'pending' ? 'selected' : ''} onClick={() => setFilter('pending')}>Menunggu</button><button className={filter === 'approved' ? 'selected' : ''} onClick={() => setFilter('approved')}>Disetujui</button><button className={filter === 'rejected' ? 'selected' : ''} onClick={() => setFilter('rejected')}>Ditolak</button><button className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>Semua</button></div>{rows.length ? <div className="application-list">{rows.map((item) => <article className="application-review-card" key={item.id}><div className="review-card-head"><div className="user-avatar">{initials(item.fullName)}</div><div><h3>{item.fullName}</h3><span>{item.email}</span></div><StatusPill status={item.status} /></div><div className="review-data"><div><small>Spesialisasi</small><strong>{item.specialization}</strong></div><div><small>Pengalaman</small><strong>{item.experience} tahun</strong></div><div><small>Nomor STR</small><strong>{item.strNumber}</strong></div><div><small>Biaya konsultasi</small><strong>{money(item.fee)}</strong></div><div><small>Lokasi praktik</small><strong>{item.location}</strong></div><div><small>Fasilitas</small><strong>{item.hospital}</strong></div><div><small>Kontak</small><strong>{item.phone}</strong></div><div><small>Jadwal praktik</small><strong>{item.schedule}</strong></div></div>{item.about && <p className="review-about">{item.about}</p>}{item.status === 'pending' && <div className="review-actions"><button className="btn btn-danger-soft" onClick={() => onReview(item, 'rejected')}>Tolak</button><button className="btn btn-primary" onClick={() => onReview(item, 'approved')}><Check size={16} /> Setujui dokter</button></div>}</article>)}</div> : <EmptyState icon={ClipboardList} title="Tidak ada pengajuan" text="Pengajuan pada kategori ini akan muncul di sini." />}</div>;
}

function AdminTable({ title, description, columns, rows, emptyText }) {
  return <div className="page-content"><div className="page-intro"><div><span className="eyebrow">MANAJEMEN DATA</span><h2>{title}</h2><p>{description}</p></div><span className="doctor-count"><strong>{rows.length}</strong><span>data</span></span></div><div className="table-card"><div className="data-table-wrap"><table><thead><tr>{columns.map((col) => <th key={col.key}>{col.label}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row) => <tr key={row.id}>{columns.map((col) => <td key={col.key}>{col.render ? col.render(row[col.key], row) : row[col.key] || '—'}</td>)}</tr>) : <tr><td colSpan={columns.length} className="table-empty">{emptyText}</td></tr>}</tbody></table></div></div></div>;
}

function EmptyState({ icon: Icon, title, text, action, onAction }) {
  return <div className="empty-state"><span><Icon size={24} /></span><strong>{title}</strong><p>{text}</p>{action && <button className="btn btn-primary btn-small" onClick={onAction}>{action} <ArrowRight size={14} /></button>}</div>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('landing');
  const [section, setSection] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [adminData, setAdminData] = useState({ users: [], doctors: [], applications: [], appointments: [], stats: {} });
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [toast, setToast] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);

  const showToast = useCallback((message, type = 'success') => setToast({ message, type, id: Date.now() }), []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(null), 4200); return () => clearTimeout(timer); }, [toast]);

  const loadData = useCallback(async (role) => {
    setDataLoading(true);
    try {
      if (role === 'admin') {
        const { data } = await api.get('/admin/overview'); setAdminData(data); setAppointments(data.appointments || []);
      } else if (role === 'doctor') {
        const [a, n] = await Promise.all([api.get('/appointments'), api.get('/notifications')]);
        setAppointments(a.data.appointments || []); setNotifications(n.data.notifications || []);
      } else {
        const [d, a, n] = await Promise.all([api.get('/doctors'), api.get('/appointments'), api.get('/notifications')]);
        setDoctors(d.data.doctors || []); setSpecializations(d.data.specializations || []); setAppointments(a.data.appointments || []); setNotifications(n.data.notifications || []);
      }
    } catch (error) { showToast(getErrorMessage(error), 'error'); }
    finally { setDataLoading(false); }
  }, [showToast]);

  useEffect(() => {
    const token = localStorage.getItem('mediconnect_token');
    if (!token) return;
    api.get('/auth/me').then(({ data }) => { setUser(data.user); setPage('app'); }).catch(() => { localStorage.removeItem('mediconnect_token'); });
  }, []);
  useEffect(() => { if (user) loadData(user.role); }, [user, loadData]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const handleAuth = (data) => { localStorage.setItem('mediconnect_token', data.token); setUser(data.user); setPage('app'); setSection('dashboard'); showToast(`Selamat datang, ${data.user.fullName.split(' ')[0]}!`); };
  const logout = () => { localStorage.removeItem('mediconnect_token'); setUser(null); setPage('landing'); setSection('dashboard'); setNotifications([]); setAppointments([]); showToast('Anda telah keluar dari akun.'); };
  const changeSection = (next) => { setSection(next); if (next === 'notifications' && user?.role !== 'admin') loadNotificationsRead(); };
  const loadNotificationsRead = async () => { try { await api.patch('/notifications/read-all'); setNotifications((old) => old.map((item) => ({ ...item, read: true }))); } catch { /* silent refresh */ } };
  const refresh = () => user && loadData(user.role);

  const cancelAppointment = async (appointment) => {
    if (!window.confirm('Batalkan janji temu ini?')) return;
    try { await api.patch(`/appointments/${appointment.id}/status`, { status: 'cancelled' }); showToast('Janji temu berhasil dibatalkan.'); refresh(); } catch (error) { showToast(getErrorMessage(error), 'error'); }
  };
  const updateAppointment = async (appointment, status) => {
    try { const { data } = await api.patch(`/appointments/${appointment.id}/status`, { status }); showToast(data.message); refresh(); } catch (error) { showToast(getErrorMessage(error), 'error'); }
  };
  const downloadDocument = async (appointment) => {
    try { const response = await api.get(`/appointments/${appointment.id}/document`, { responseType: 'blob' }); const url = URL.createObjectURL(response.data); const a = document.createElement('a'); a.href = url; a.download = appointment.document.originalName; a.click(); URL.revokeObjectURL(url); }
    catch (error) { showToast(getErrorMessage(error), 'error'); }
  };
  const reviewApplication = async (application, status) => {
    const label = status === 'approved' ? 'menyetujui' : 'menolak';
    if (!window.confirm(`Yakin ingin ${label} pengajuan ${application.fullName}?`)) return;
    try { const { data } = await api.patch(`/admin/applications/${application.id}`, { status }); showToast(data.message); refresh(); }
    catch (error) { showToast(getErrorMessage(error), 'error'); }
  };

  const sectionTitle = useMemo(() => ({ dashboard: user?.role === 'admin' ? 'Ringkasan Admin' : user?.role === 'doctor' ? 'Ringkasan Dokter' : 'Ringkasan', doctors: user?.role === 'admin' ? 'Data Dokter' : 'Cari Dokter', appointments: user?.role === 'admin' ? 'Semua Janji Temu' : user?.role === 'doctor' ? 'Janji Pasien' : 'Janji Temu', notifications: 'Notifikasi', apply: 'Ajukan sebagai Dokter', applications: 'Pengajuan Dokter', users: 'Data Pengguna', profile: 'Profil Praktik' }[section] || 'Ringkasan'), [section, user]);

  if (page === 'landing') return <><Landing onLogin={() => setPage('login')} onRegister={() => setPage('register')} /><Toast toast={toast} onClose={() => setToast(null)} /></>;
  if (page === 'login' || page === 'register') return <><AuthPage mode={page} onMode={setPage} onSuccess={handleAuth} onBack={() => setPage('landing')} showToast={showToast} /><Toast toast={toast} onClose={() => setToast(null)} /></>;
  if (!user) return <div className="boot-screen"><Brand /><span>Memuat MediConnect...</span></div>;

  const body = () => {
    if (dataLoading && !doctors.length && !appointments.length && user.role !== 'admin') return <div className="loading-panel">Menyiapkan data dashboard...</div>;
    if (user.role === 'admin') {
      if (section === 'dashboard') return <AdminDashboard data={adminData} setSection={changeSection} />;
      if (section === 'applications') return <AdminApplications applications={adminData.applications || []} onReview={reviewApplication} />;
      if (section === 'doctors') return <AdminTable title="Data dokter" description="Dokter yang telah terdaftar dan disetujui di MediConnect." rows={adminData.doctors || []} emptyText="Belum ada data dokter." columns={[{ key: 'name', label: 'Nama dokter' }, { key: 'specialization', label: 'Spesialisasi' }, { key: 'location', label: 'Lokasi' }, { key: 'hospital', label: 'Fasilitas' }, { key: 'status', label: 'Status', render: (v) => <StatusPill status={v} /> }]} />;
      if (section === 'users') return <AdminTable title="Data pengguna" description="Daftar akun pasien, dokter, dan administrator." rows={adminData.users || []} emptyText="Belum ada pengguna." columns={[{ key: 'fullName', label: 'Nama lengkap' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Telepon' }, { key: 'role', label: 'Peran', render: (v) => <span className="role-label">{v === 'admin' ? 'Admin' : v === 'doctor' ? 'Dokter' : 'Pasien'}</span> }]} />;
      if (section === 'appointments') return <AdminTable title="Semua janji temu" description="Pemantauan seluruh permintaan dan jadwal konsultasi." rows={adminData.appointments || []} emptyText="Belum ada janji temu." columns={[{ key: 'patientName', label: 'Pasien' }, { key: 'doctorName', label: 'Dokter' }, { key: 'dateTime', label: 'Jadwal', render: (v) => `${dateLabel(v)} · ${timeLabel(v)}` }, { key: 'status', label: 'Status', render: (v) => <StatusPill status={v} /> }]} />;
    }
    if (user.role === 'doctor') {
      if (section === 'dashboard') return <div className="page-content"><section className="welcome-banner doctor-welcome"><div className="welcome-text"><span className="welcome-chip"><Stethoscope size={13} /> DASHBOARD DOKTER</span><h2>Selamat bertugas, {user.fullName.split(' ')[0]}.</h2><p>Kelola permintaan konsultasi, pantau jadwal pasien, dan perbarui status janji temu.</p><div className="welcome-actions"><button className="btn btn-white" onClick={() => changeSection('appointments')}>Lihat permintaan <ArrowRight size={16} /></button></div></div><div className="welcome-art"><div className="welcome-circle"><Stethoscope size={62} /></div></div></section><div className="stats-grid"><StatCard icon={CalendarDays} label="Total janji temu" value={appointments.length} foot="Seluruh permintaan pasien" tone="blue" /><StatCard icon={Clock3} label="Menunggu tindakan" value={appointments.filter((a) => a.status === 'pending').length} foot="Perlu konfirmasi" tone="amber" /><StatCard icon={CheckCircle2} label="Selesai" value={appointments.filter((a) => a.status === 'completed').length} foot="Konsultasi selesai" tone="green" /></div><section className="content-section"><div className="section-heading compact-heading"><div><h2>Permintaan terbaru</h2><p>Janji temu pasien yang perlu ditinjau.</p></div><button className="text-link" onClick={() => changeSection('appointments')}>Kelola janji <ArrowRight size={15} /></button></div>{appointments.slice(0, 3).map((item) => <div className="doctor-appointment-row" key={item.id}><div className="user-avatar">{initials(item.patientName)}</div><div><strong>{item.patientName}</strong><span>{dateLabel(item.dateTime)} · {timeLabel(item.dateTime)} WIB</span><small>{item.reason}</small></div><StatusPill status={item.status} /></div>)}</section></div>;
      if (section === 'appointments') return <DoctorAppointments appointments={appointments} onUpdate={updateAppointment} onDownload={downloadDocument} />;
      if (section === 'notifications') return <NotificationsPage notifications={notifications} onReadAll={loadNotificationsRead} />;
      if (section === 'profile') return <DoctorProfilePage user={user} appointments={appointments} />;
    }
    if (section === 'dashboard') return <PatientDashboard user={user} doctors={doctors} appointments={appointments} setSection={changeSection} openBooking={setBookingDoctor} />;
    if (section === 'doctors') return <DoctorDirectory doctors={doctors} specializations={specializations} onBook={setBookingDoctor} />;
    if (section === 'appointments') return <AppointmentsPage appointments={appointments} onCancel={cancelAppointment} onDownload={downloadDocument} user={user} />;
    if (section === 'notifications') return <NotificationsPage notifications={notifications} onReadAll={loadNotificationsRead} />;
    if (section === 'apply') return <ApplyDoctorPage user={user} showToast={showToast} onSubmitted={refresh} />;
    return null;
  };

  return <div className="app-shell"><Sidebar user={user} section={section} setSection={changeSection} onLogout={logout} collapsed={collapsed} setCollapsed={setCollapsed} /><main className="dashboard-main"><DashboardHeader user={user} title={sectionTitle} subtitle={user.role === 'admin' ? 'Kelola data dan aktivitas platform.' : user.role === 'doctor' ? 'Kelola aktivitas praktik Anda.' : 'Kelola kebutuhan konsultasi kesehatanmu.'} notificationCount={unreadCount} onNotifications={() => changeSection(user.role === 'admin' ? 'applications' : 'notifications')} /><div className="dashboard-scroll">{body()}<footer className="dashboard-footer"><span>© {new Date().getFullYear()} MediConnect · Demo aplikasi booking dokter.</span><span>Data pada aplikasi ini bersifat simulasi.</span></footer></div></main>{bookingDoctor && <BookingModal doctor={bookingDoctor} onClose={() => setBookingDoctor(null)} onBooked={refresh} showToast={showToast} />}<Toast toast={toast} onClose={() => setToast(null)} /></div>;
}

function DoctorAppointments({ appointments, onUpdate, onDownload }) {
  return <div className="page-content"><div className="page-intro"><div><span className="eyebrow">PRAKTIK DOKTER</span><h2>Permintaan janji pasien</h2><p>Tinjau informasi pasien dan kelola status konsultasi.</p></div><div className="doctor-count"><strong>{appointments.filter((a) => a.status === 'pending').length}</strong><span>perlu tindakan</span></div></div>{appointments.length ? <div className="doctor-appointment-list">{appointments.map((item) => <article className="doctor-appointment-card" key={item.id}><div className="doctor-appointment-top"><div className="user-avatar">{initials(item.patientName)}</div><div className="patient-detail"><strong>{item.patientName}</strong><span>{item.patientPhone || 'Nomor telepon tidak tersedia'}</span></div><StatusPill status={item.status} /></div><div className="patient-appointment-meta"><span><CalendarDays size={15} /> {dateLabel(item.dateTime)}</span><span><Clock3 size={15} /> {timeLabel(item.dateTime)} WIB</span></div><div className="patient-reason"><small>Keluhan / tujuan konsultasi</small><p>{item.reason}</p></div>{item.document && <button className="document-link" onClick={() => onDownload(item)}><FileText size={15} /> {item.document.originalName} <Download size={14} /></button>}{item.status === 'pending' && <div className="review-actions"><button className="btn btn-danger-soft" onClick={() => onUpdate(item, 'rejected')}>Tolak</button><button className="btn btn-primary" onClick={() => onUpdate(item, 'confirmed')}><Check size={16} /> Konfirmasi jadwal</button></div>}{item.status === 'confirmed' && <div className="review-actions"><button className="btn btn-outline" onClick={() => onUpdate(item, 'completed')}><CheckCircle2 size={16} /> Tandai selesai</button></div>}</article>)}</div> : <EmptyState icon={CalendarDays} title="Belum ada permintaan" text="Permintaan janji temu dari pasien akan muncul di halaman ini." />}</div>;
}
