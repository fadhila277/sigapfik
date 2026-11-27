import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { checkOperationalStatus } from '../../utils/dateAndSla';
import { SigapLogo } from '../common/SigapLogo';

export const AuthView: React.FC = () => {
  const {
    users,
    schedule,
    holidays,
    loginWithEmail,
    registerAccount,
    verifyEmailCode,
    switchUser,
    setActiveTab,
    openTicketDetail,
    requestProtectedDownload,
    showToast,
    pendingDownloadTicketId,
  } = useSigap();

  const [mode, setMode] = useState<'login' | 'register' | 'verify'>('login');
  const [email, setEmail] = useState('andini.2310512014@mahasiswa.upnvj.ac.id');
  const [password, setPassword] = useState('********');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regIdentifier, setRegIdentifier] = useState('');
  const [regProdi, setRegProdi] = useState('S1 Sistem Informasi');
  const [regOrg, setRegOrg] = useState('');

  // Email verification state
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [sentCodeHint, setSentCodeHint] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState('');

  const emailInputRef = useRef<HTMLInputElement>(null);
  const opStatus = checkOperationalStatus(new Date(), schedule, holidays);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = loginWithEmail(email);
    if (!res.ok) {
      setErrorMsg(res.message);
      if (res.pendingVerificationUserId) {
        setPendingUserId(res.pendingVerificationUserId);
        setMode('verify');
      }
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!regName.trim() || !regEmail.trim() || !regIdentifier.trim()) {
      setErrorMsg('Lengkapi nama lengkap, NIM, dan email kampus.');
      return;
    }
    const res = registerAccount({
      name: regName,
      email: regEmail,
      identifier: regIdentifier,
      prodiOrUnit: regProdi,
      organization: regOrg,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    if (res.userId) {
      setPendingUserId(res.userId);
      setSentCodeHint(res.generatedCode || null);
      setMode('verify');
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!pendingUserId) return;
    const res = verifyEmailCode(pendingUserId, codeInput);
    if (!res.ok) {
      setErrorMsg(res.message);
    }
  };

  const focusLogin = () => {
    setMode('login');
    setTimeout(() => emailInputRef.current?.focus(), 60);
  };

  return (
    <div className="min-h-dvh bg-slate-50 flex flex-col">
      {/* Clean 3-Zone Website Top Bar */}
      <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-8 sticky top-0 z-30">
        <a
          href="#top"
          className="flex items-center gap-2.5 font-display font-bold text-lg tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          <SigapLogo className="w-8 h-8" />
          <span>SIGAP FIK</span>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#layanan"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Layanan Surat
          </a>
          <a
            href="#fasilitas"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Fasilitas FIK
          </a>
          <a
            href="#jam-layanan"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Jam Layanan TU
          </a>
          <a
            href="#uji-prd"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Skenario Uji
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={focusLogin}
            className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-orange-600 rounded-xl hover:bg-orange-700 transition-colors whitespace-nowrap shrink-0"
          >
            Masuk Portal
          </button>
        </div>
      </header>

      {/* Main Web Content */}
      <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Campus Visual, Portal Value & Service Overview */}
          <div className="lg:col-span-7 space-y-6">
            {/* Hero Campus Photo + Editorial Headline */}
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white">
              <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                {!imgError ? (
                  <img
                    src="/src/assets/images/fik_campus_portal_1795744031635.jpg"
                    alt="Gedung Fakultas Ilmu Komputer UPN Veteran Jakarta"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-orange-600 to-slate-900 flex items-center justify-center p-8">
                    <Building2 className="w-16 h-16 text-orange-200/80" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 text-white space-y-2">
                  <p className="text-xs font-medium text-orange-300">
                    Fakultas Ilmu Komputer · UPN &ldquo;Veteran&rdquo; Jakarta
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-balance">
                    Portal Terpadu Administrasi Surat & Peminjaman Fasilitas FIK
                  </h1>
                  <p className="text-sm text-slate-200 max-w-2xl leading-relaxed">
                    Ajukan surat akademik, lacak 8 status proses secara real-time, unggah revisi pada
                    tiket yang sama, dan validasi jadwal ruangan tanpa bentrok.
                  </p>
                </div>
              </div>

              {/* Operational Status Strip */}
              <div
                id="jam-layanan"
                className="px-6 py-4 bg-white border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">{opStatus.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{opStatus.detail}</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
                  Estimasi SLA: 3–4 hari kerja
                </span>
              </div>
            </div>

            {/* 4 New FIK Service Pillars */}
            <section id="layanan" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Layanan Administrasi & Fasilitas New FIK
                </h2>
                <span className="text-xs text-slate-500">4 Kelompok Surat · Ruang & Alat</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-orange-600">
                    <FileText className="w-4 h-4" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Administrasi Kemahasiswaan
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Surat aktif kuliah, rekomendasi beasiswa, dan dispensasi kegiatan mahasiswa.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-orange-600">
                    <FileText className="w-4 h-4" />
                    <h3 className="text-sm font-bold text-slate-900">Riset / KP / Magang</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Surat pengantar magang industri, kerja praktik, dan izin observasi riset.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-orange-600">
                    <FileText className="w-4 h-4" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Proposal & Tugas Akhir / Skripsi
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Pengesahan proposal kegiatan/penelitian, izin pengambilan data, dan pengantar
                    sidang.
                  </p>
                </div>

                <div
                  id="fasilitas"
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5"
                >
                  <div className="flex items-center gap-2 text-orange-600">
                    <Building2 className="w-4 h-4" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Peminjaman Ruangan & Peralatan
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Digi Lab, Auditorium, Lab Komputer & peralatan dengan cek benturan otomatis.
                  </p>
                </div>
              </div>
            </section>

            {/* Quick PRD Test Shortcuts */}
            <section id="uji-prd" className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-orange-600" />
                  <span>Pintasan Skenario Uji Alur PRD</span>
                </h2>
                <span className="text-xs text-slate-500">Simulasi Interaktif</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    switchUser('usr-andini');
                    setActiveTab('tickets');
                    openTicketDetail('SGP-SUR-2026-0101');
                  }}
                  className="min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 text-left text-xs font-medium text-slate-700 transition"
                >
                  <p className="font-semibold text-slate-900">Revisi Tiket Sama</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Andini · Status Perlu Revisi</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    switchUser('usr-dika');
                    setActiveTab('facility');
                  }}
                  className="min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 text-left text-xs font-medium text-slate-700 transition"
                >
                  <p className="font-semibold text-slate-900">Konflik Jadwal Fasilitas</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Dika · Digi Lab FIK</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = requestProtectedDownload('SGP-SUR-2026-0098');
                    showToast(res.message, 'info');
                  }}
                  className="min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 text-left text-xs font-medium text-slate-700 transition"
                >
                  <p className="font-semibold text-slate-900 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-orange-600" />
                    <span>Tautan Terproteksi</span>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Uji proteksi unduh F06</p>
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Login / Register / Persona Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 space-y-5">
              <div className="flex items-start gap-3">
                <SigapLogo className="w-10 h-10 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {mode === 'login'
                      ? 'Masuk ke SIGAP FIK'
                      : mode === 'register'
                      ? 'Daftar Akun Mahasiswa'
                      : 'Verifikasi Email Kampus'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Gunakan akun resmi UPNVJ atau pilih persona demo di bawah untuk mencoba portal.
                  </p>
                </div>
              </div>

              {pendingDownloadTicketId && (
                <div className="rounded-xl bg-orange-50 border border-orange-200 p-3 flex items-start gap-2.5 text-xs text-orange-900">
                  <Lock className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Login diperlukan untuk mengunduh surat pada tiket{' '}
                    <span className="font-mono font-semibold">{pendingDownloadTicketId}</span>.
                  </p>
                </div>
              )}

              {/* Mode Switch */}
              {mode !== 'verify' && (
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg(null);
                    }}
                    className={`min-h-[40px] text-xs font-semibold rounded-lg transition whitespace-nowrap ${
                      mode === 'login'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Masuk Akun
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setErrorMsg(null);
                    }}
                    className={`min-h-[40px] text-xs font-semibold rounded-lg transition whitespace-nowrap ${
                      mode === 'register'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Daftar Mahasiswa
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2.5 text-xs text-red-800">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{errorMsg}</p>
                </div>
              )}

              {mode === 'login' && (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Email Kampus UPNVJ
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        ref={emailInputRef}
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nim@mahasiswa.upnvj.ac.id"
                        className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-orange-500 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Kata Sandi</label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-orange-500 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition"
                  >
                    <span>Masuk ke SIGAP FIK</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {mode === 'register' && (
                <form onSubmit={handleRegister} className="space-y-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Contoh: Bimo Nugroho"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:border-orange-500 focus:outline-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700">NIM</label>
                      <input
                        type="text"
                        value={regIdentifier}
                        onChange={(e) => setRegIdentifier(e.target.value)}
                        placeholder="2310512099"
                        className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono focus:bg-white focus:border-orange-500 focus:outline-none"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Program Studi
                      </label>
                      <select
                        value={regProdi}
                        onChange={(e) => setRegProdi(e.target.value)}
                        className="w-full min-h-[44px] px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:border-orange-500 focus:outline-none"
                      >
                        <option>S1 Sistem Informasi</option>
                        <option>D3 Sistem Informasi</option>
                        <option>S1 Informatika</option>
                        <option>S1 Sains Data</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Email Kampus (@mahasiswa.upnvj.ac.id)
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="nama.nim@mahasiswa.upnvj.ac.id"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:border-orange-500 focus:outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Ormawa / KSM (Opsional)
                    </label>
                    <input
                      type="text"
                      value={regOrg}
                      onChange={(e) => setRegOrg(e.target.value)}
                      placeholder="Contoh: HIMA S1 SI / KSM Android"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition"
                  >
                    <span>Kirim Kode Verifikasi</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {mode === 'verify' && (
                <form onSubmit={handleVerify} className="space-y-4">
                  <div className="rounded-2xl bg-orange-50 border border-orange-200 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-orange-800 font-semibold text-xs">
                      <CheckCircle2 className="w-4 h-4 text-orange-600" />
                      <span>Verifikasi Email Kampus</span>
                    </div>
                    <p className="text-xs text-orange-900 leading-relaxed">
                      Masukkan kode verifikasi 6 digit yang dikirim ke email kampus Anda untuk
                      mengaktifkan akun.
                    </p>
                    {sentCodeHint && (
                      <div className="mt-2 rounded-xl bg-white border border-orange-200 px-3 py-2 flex items-center justify-between text-xs">
                        <span className="text-slate-600">Simulasi Inbox Kampus:</span>
                        <span className="font-mono font-bold text-orange-700 tracking-widest tabular-nums">
                          {sentCodeHint}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Kode Verifikasi (6 Digit)
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="123456"
                      className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 text-center font-mono text-lg font-bold tracking-[0.35em] focus:bg-white focus:border-orange-500 focus:outline-none"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition"
                  >
                    <span>Aktifkan Akun & Masuk</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg(null);
                    }}
                    className="w-full min-h-[40px] text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Kembali ke Login
                  </button>
                </form>
              )}

              {/* Quick Demo Persona Login */}
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <p className="text-xs font-semibold text-slate-700">
                  Masuk Cepat Berdasarkan Peran & Persona
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        if (!u.isActive) {
                          setEmail(u.email);
                          const res = loginWithEmail(u.email);
                          if (!res.ok) setErrorMsg(res.message);
                        } else {
                          switchUser(u.id);
                        }
                      }}
                      className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-orange-300 hover:bg-orange-50/40 text-left flex items-center justify-between gap-2 transition"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">{u.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {u.personaTag} ·{' '}
                          {u.role === 'mahasiswa' ? u.prodiOrUnit : u.organization}
                        </p>
                      </div>
                      {u.isActive ? (
                        <UserCheck className="w-4 h-4 text-orange-600 shrink-0" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-red-500 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Official Campus Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 sm:px-8 py-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p className="font-medium text-slate-700">
            SIGAP FIK · Fakultas Ilmu Komputer UPN &ldquo;Veteran&rdquo; Jakarta
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-600" />
              Jl. RS. Fatmawati, Pondok Labu, Jakarta Selatan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-orange-600" />
              fik@upnvj.ac.id
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Phone className="w-3.5 h-3.5 text-orange-600" />
              +62 851-8455-4123
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
