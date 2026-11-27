import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_HOLIDAYS,
  SEED_INVENTORY,
  SEED_NOTIFICATIONS,
  SEED_SCHEDULE,
  SEED_TICKETS,
  SEED_USERS,
  SERVICE_CATALOG,
} from '../data/seedData';
import {
  ActiveTab,
  AppNotification,
  FacilityBookingRequest,
  FacilityInventoryItem,
  HolidayEntry,
  OperationalSchedule,
  SigapTicket,
  TicketAttachment,
  TicketStatus,
  UserAccount,
  UserRole,
} from '../types/sigap';
import { checkOperationalStatus } from '../utils/dateAndSla';

const STORAGE_KEY = 'sigap_fik_state_v1';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface PersistedState {
  users: UserAccount[];
  currentUserId: string | null;
  tickets: SigapTicket[];
  inventory: FacilityInventoryItem[];
  schedule: OperationalSchedule;
  holidays: HolidayEntry[];
  notifications: AppNotification[];
}

interface FacilityValidationResult {
  valid: boolean;
  conflicts: string[];
  capacityError: string | null;
  stockErrors: string[];
}

interface SigapContextValue {
  users: UserAccount[];
  currentUser: UserAccount | null;
  tickets: SigapTicket[];
  inventory: FacilityInventoryItem[];
  schedule: OperationalSchedule;
  holidays: HolidayEntry[];
  notifications: AppNotification[];
  activeTab: ActiveTab;
  selectedTicketId: string | null;
  pendingDownloadTicketId: string | null;
  toast: ToastMessage | null;
  setActiveTab: (tab: ActiveTab) => void;
  openTicketDetail: (ticketId: string) => void;
  closeTicketDetail: () => void;
  switchUser: (userId: string) => void;
  logout: () => void;
  loginWithEmail: (email: string) => { ok: boolean; message: string; pendingVerificationUserId?: string };
  registerAccount: (payload: {
    name: string;
    email: string;
    identifier: string;
    prodiOrUnit: string;
    organization?: string;
  }) => { ok: boolean; message: string; userId?: string; generatedCode?: string };
  verifyEmailCode: (userId: string, code: string) => { ok: boolean; message: string };
  submitLetterTicket: (payload: {
    serviceId: string;
    formValues: Record<string, string>;
    attachment: { fileName: string; fileSizeMb: number; fileType: string };
  }) => { ok: boolean; ticketId?: string; message: string };
  validateFacilityBooking: (req: FacilityBookingRequest) => FacilityValidationResult;
  submitFacilityTicket: (payload: {
    request: FacilityBookingRequest;
    attachment: { fileName: string; fileSizeMb: number; fileType: string };
  }) => { ok: boolean; ticketId?: string; message: string };
  updateTicketStatus: (
    ticketId: string,
    newStatus: TicketStatus,
    note: string,
    finalLetterFileName?: string
  ) => { ok: boolean; message: string };
  uploadRevisionAttachment: (
    ticketId: string,
    attachment: { fileName: string; fileSizeMb: number; fileType: string },
    note: string
  ) => { ok: boolean; message: string };
  sendTicketMessage: (ticketId: string, text: string) => void;
  requestProtectedDownload: (ticketId: string) => { allowed: boolean; message: string };
  clearPendingDownload: () => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  saveSchedule: (newSchedule: OperationalSchedule) => void;
  addHoliday: (date: string, name: string, category: 'Nasional' | 'Fakultas') => void;
  removeHoliday: (id: string) => void;
  saveInventoryItem: (item: FacilityInventoryItem) => void;
  toggleInventoryActive: (id: string) => void;
  resetDemoData: () => void;
  showToast: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

const SigapContext = createContext<SigapContextValue | null>(null);

function buildInitialPersistedState(): PersistedState {
  return {
    users: SEED_USERS,
    currentUserId: 'usr-andini',
    tickets: SEED_TICKETS,
    inventory: SEED_INVENTORY,
    schedule: SEED_SCHEDULE,
    holidays: SEED_HOLIDAYS,
    notifications: SEED_NOTIFICATIONS,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.tickets) && Array.isArray(parsed.users)) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return buildInitialPersistedState();
}

export const SigapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [pendingDownloadTicketId, setPendingDownloadTicketId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = (text: string, tone: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}`;
    setToast({ id, text, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  };

  const currentUser = state.users.find((u) => u.id === state.currentUserId) || null;

  const pushNotification = (
    recipientIds: string[],
    ticketId: string,
    title: string,
    body: string,
    channel: 'dashboard' | 'email' = 'dashboard'
  ) => {
    const nowIso = new Date().toISOString();
    const created: AppNotification[] = recipientIds.map((recipientId, idx) => ({
      id: `notif-${Date.now()}-${idx}`,
      recipientId,
      ticketId,
      title,
      body,
      channel,
      createdAt: nowIso,
      isRead: false,
    }));
    setState((prev) => ({
      ...prev,
      notifications: [...created, ...prev.notifications],
    }));
  };

  const openTicketDetail = (ticketId: string) => {
    setSelectedTicketId(ticketId);
  };

  const closeTicketDetail = () => {
    setSelectedTicketId(null);
  };

  const switchUser = (userId: string) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    if (!target.isActive) {
      showToast('Akun ini telah dinonaktifkan dan tidak dapat mengakses layanan.', 'error');
      return;
    }
    setState((prev) => ({ ...prev, currentUserId: userId }));
    setSelectedTicketId(null);
    setActiveTab('home');
    showToast(`Beralih ke ${target.name} (${target.role.toUpperCase()})`, 'info');
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setSelectedTicketId(null);
    setActiveTab('home');
    showToast('Anda telah keluar dari sesi SIGAP FIK.', 'info');
  };

  const loginWithEmail = (emailInput: string) => {
    const normalized = emailInput.trim().toLowerCase();
    const found = state.users.find((u) => u.email.toLowerCase() === normalized);
    if (!found) {
      return {
        ok: false,
        message: 'Email kampus tidak terdaftar. Silakan registrasi akun mahasiswa terlebih dahulu.',
      };
    }
    if (!found.isActive) {
      return {
        ok: false,
        message: 'Akses ditolak: Status akun kampus Anda nonaktif.',
      };
    }
    if (!found.isVerified) {
      return {
        ok: false,
        message: 'Akun belum diverifikasi. Masukkan kode verifikasi 6 digit email kampus.',
        pendingVerificationUserId: found.id,
      };
    }

    setState((prev) => ({ ...prev, currentUserId: found.id }));
    setActiveTab('home');
    if (pendingDownloadTicketId) {
      setSelectedTicketId(pendingDownloadTicketId);
      setPendingDownloadTicketId(null);
    }
    showToast(`Selamat datang, ${found.name}`, 'success');
    return { ok: true, message: 'Login berhasil.' };
  };

  const registerAccount = (payload: {
    name: string;
    email: string;
    identifier: string;
    prodiOrUnit: string;
    organization?: string;
  }) => {
    const email = payload.email.trim().toLowerCase();
    if (!email.endsWith('@upnvj.ac.id') && !email.endsWith('@mahasiswa.upnvj.ac.id')) {
      return {
        ok: false,
        message: 'Wajib menggunakan email resmi kampus (@mahasiswa.upnvj.ac.id atau @upnvj.ac.id).',
      };
    }
    if (state.users.some((u) => u.email.toLowerCase() === email)) {
      return {
        ok: false,
        message: 'Email kampus sudah terdaftar. Silakan masuk melalui halaman Login.',
      };
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      name: payload.name.trim(),
      email,
      identifier: payload.identifier.trim(),
      prodiOrUnit: payload.prodiOrUnit,
      role: 'mahasiswa',
      organization: payload.organization?.trim() || 'Mahasiswa FIK',
      isActive: true,
      isVerified: false,
      verificationCode: code,
      personaTag: 'Mahasiswa Terdaftar',
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
    }));

    return {
      ok: true,
      message: `Kode verifikasi telah dikirim ke ${email}`,
      userId: newUser.id,
      generatedCode: code,
    };
  };

  const verifyEmailCode = (userId: string, code: string) => {
    const user = state.users.find((u) => u.id === userId);
    if (!user) return { ok: false, message: 'Akun tidak ditemukan.' };
    if (user.verificationCode !== code.trim()) {
      return {
        ok: false,
        message: 'Kode verifikasi salah. Akun tetap belum aktif, silakan periksa kembali.',
      };
    }

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, isVerified: true, verificationCode: undefined } : u
      ),
      currentUserId: userId,
    }));
    setActiveTab('home');
    showToast('Verifikasi email berhasil! Akun mahasiswa aktif.', 'success');
    return { ok: true, message: 'Verifikasi berhasil.' };
  };

  const submitLetterTicket = (payload: {
    serviceId: string;
    formValues: Record<string, string>;
    attachment: { fileName: string; fileSizeMb: number; fileType: string };
  }) => {
    if (!currentUser) return { ok: false, message: 'Silakan login terlebih dahulu.' };
    if (payload.attachment.fileSizeMb > 100) {
      return {
        ok: false,
        message: 'Ukuran file melebihi batas maksimal 100 MB per file. Pengajuan ditolak.',
      };
    }

    const service = SERVICE_CATALOG.find((s) => s.id === payload.serviceId);
    if (!service) return { ok: false, message: 'Jenis layanan tidak ditemukan.' };

    const now = new Date();
    const nowIso = now.toISOString();
    const opStatus = checkOperationalStatus(now, state.schedule, state.holidays);
    const seq = String(105 + state.tickets.length).padStart(4, '0');
    const ticketId = `SGP-SUR-2026-${seq}`;

    const newTicket: SigapTicket = {
      id: ticketId,
      kind: 'surat',
      serviceId: service.id,
      serviceGroup: service.group,
      title: service.title,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantEmail: currentUser.email,
      applicantIdentifier: currentUser.identifier,
      applicantProdi: currentUser.prodiOrUnit,
      applicantOrganization: payload.formValues.organisasi || payload.formValues.namaOrganisasi || currentUser.organization,
      status: 'Menunggu Diproses',
      createdAt: nowIso,
      updatedAt: nowIso,
      submittedOutsideHours: !opStatus.isOpen,
      formValues: payload.formValues,
      checklistConfirmed: true,
      attachments: [
        {
          id: `att-${Date.now()}`,
          fileName: payload.attachment.fileName,
          fileSizeMb: payload.attachment.fileSizeMb,
          fileType: payload.attachment.fileType,
          uploadedAt: nowIso,
          uploadedBy: currentUser.name,
          version: 1,
        },
      ],
      history: [
        {
          id: `hist-${Date.now()}`,
          status: 'Menunggu Diproses',
          actorName: 'Sistem SIGAP FIK',
          actorRole: 'sistem',
          note: opStatus.isOpen
            ? 'Pengajuan diterima dan masuk antrean layanan TU.'
            : `Tercatat di luar jam operasional (${opStatus.label}). Masuk antrean untuk jam operasional berikutnya.`,
          timestamp: nowIso,
        },
      ],
      messages: [],
      revisionWaitMinutes: 0,
    };

    const adminIds = state.users.filter((u) => u.role === 'admin').map((u) => u.id);
    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
    }));

    pushNotification(
      [currentUser.id],
      ticketId,
      `Pengajuan Diterima · ${ticketId}`,
      `${service.title} tercatat dengan status Menunggu Diproses (estimasi 3–4 hari kerja).`,
      'email'
    );
    pushNotification(
      adminIds,
      ticketId,
      `Antrean Baru · ${ticketId}`,
      `${currentUser.name} mengajukan ${service.title}.`,
      'dashboard'
    );

    showToast(`Nomor tiket ${ticketId} berhasil dibuat.`, 'success');
    return { ok: true, ticketId, message: 'Pengajuan berhasil dikirim.' };
  };

  const validateFacilityBooking = (req: FacilityBookingRequest): FacilityValidationResult => {
    const conflicts: string[] = [];
    const stockErrors: string[] = [];
    let capacityError: string | null = null;

    const fac = state.inventory.find((i) => i.id === req.facilityId);
    if (!fac || !fac.isActive) {
      capacityError = 'Fasilitas yang dipilih sedang tidak aktif / tidak tersedia.';
    } else if (req.quantityOrParticipants > fac.capacityOrStock) {
      capacityError = `Jumlah melebihi batas inventaris ${fac.name} (maks. ${fac.capacityOrStock} ${fac.unitLabel}).`;
    } else if (req.quantityOrParticipants <= 0) {
      capacityError = `Jumlah ${fac.unitLabel} harus minimal 1.`;
    }

    // Check equipment needs stock
    if (req.equipmentNeeds && req.equipmentNeeds.length > 0) {
      for (const eq of req.equipmentNeeds) {
        const inv = state.inventory.find((i) => i.id === eq.facilityId);
        if (!inv || !inv.isActive) {
          stockErrors.push(`${eq.name} sedang dinonaktifkan admin.`);
        } else if (eq.quantity > inv.capacityOrStock) {
          stockErrors.push(
            `Permintaan ${eq.name} (${eq.quantity} unit) melebihi stok tersedia (${inv.capacityOrStock} unit).`
          );
        }
      }
    }

    // Check time overlap against active facility bookings
    const toMins = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return (h || 0) * 60 + (m || 0);
    };
    const reqStart = toMins(req.startTime);
    const reqEnd = toMins(req.endTime);

    if (reqEnd <= reqStart) {
      conflicts.push('Jam selesai harus lebih besar dari jam mulai.');
    } else {
      const activeStatuses: TicketStatus[] = [
        'Menunggu Diproses',
        'Sedang Diproses',
        'Menunggu Persetujuan Pimpinan',
        'Disetujui',
      ];
      for (const t of state.tickets) {
        if (t.kind !== 'fasilitas' || !t.facilityRequest) continue;
        if (!activeStatuses.includes(t.status)) continue;
        if (t.facilityRequest.date !== req.date) continue;

        const existStart = toMins(t.facilityRequest.startTime);
        const existEnd = toMins(t.facilityRequest.endTime);
        const overlaps = reqStart < existEnd && reqEnd > existStart;

        if (overlaps && t.facilityRequest.facilityId === req.facilityId) {
          conflicts.push(
            `Benturan jadwal dengan tiket ${t.id} (${t.facilityRequest.organizationName}, ${t.facilityRequest.startTime}–${t.facilityRequest.endTime} WIB · ${t.status}).`
          );
        }

        // Also check shared equipment stock overlap at the same date & time
        if (overlaps && req.equipmentNeeds && t.facilityRequest.equipmentNeeds) {
          for (const eqReq of req.equipmentNeeds) {
            const existingEq = t.facilityRequest.equipmentNeeds.find(
              (e) => e.facilityId === eqReq.facilityId
            );
            const inv = state.inventory.find((i) => i.id === eqReq.facilityId);
            if (existingEq && inv) {
              const remaining = inv.capacityOrStock - existingEq.quantity;
              if (eqReq.quantity > remaining) {
                stockErrors.push(
                  `Stok ${eqReq.name} pada jam tersebut tersisa ${Math.max(0, remaining)} unit (terpakai oleh ${t.id}).`
                );
              }
            }
          }
        }
      }
    }

    return {
      valid: conflicts.length === 0 && !capacityError && stockErrors.length === 0,
      conflicts,
      capacityError,
      stockErrors,
    };
  };

  const submitFacilityTicket = (payload: {
    request: FacilityBookingRequest;
    attachment: { fileName: string; fileSizeMb: number; fileType: string };
  }) => {
    if (!currentUser) return { ok: false, message: 'Silakan login terlebih dahulu.' };
    if (payload.attachment.fileSizeMb > 100) {
      return {
        ok: false,
        message: 'Ukuran surat pendukung melebihi 100 MB.',
      };
    }

    const validation = validateFacilityBooking(payload.request);
    if (!validation.valid) {
      const firstErr =
        validation.capacityError || validation.conflicts[0] || validation.stockErrors[0] || 'Validasi gagal.';
      return { ok: false, message: firstErr };
    }

    const nowIso = new Date().toISOString();
    const seq = String(43 + state.tickets.length).padStart(4, '0');
    const ticketId = `SGP-FAS-2026-${seq}`;

    const newTicket: SigapTicket = {
      id: ticketId,
      kind: 'fasilitas',
      title: `Peminjaman Fasilitas: ${payload.request.facilityName}`,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantEmail: currentUser.email,
      applicantIdentifier: currentUser.identifier,
      applicantProdi: currentUser.prodiOrUnit,
      applicantOrganization: payload.request.organizationName || currentUser.organization,
      status: 'Menunggu Diproses',
      createdAt: nowIso,
      updatedAt: nowIso,
      submittedOutsideHours: !checkOperationalStatus(new Date(), state.schedule, state.holidays).isOpen,
      formValues: {
        kegiatan: payload.request.activityName,
        kategori: payload.request.applicantCategory,
        organisasi: payload.request.organizationName,
      },
      checklistConfirmed: true,
      facilityRequest: payload.request,
      attachments: [
        {
          id: `att-${Date.now()}`,
          fileName: payload.attachment.fileName,
          fileSizeMb: payload.attachment.fileSizeMb,
          fileType: payload.attachment.fileType,
          uploadedAt: nowIso,
          uploadedBy: currentUser.name,
          version: 1,
        },
      ],
      history: [
        {
          id: `hist-${Date.now()}`,
          status: 'Menunggu Diproses',
          actorName: 'Sistem SIGAP FIK',
          actorRole: 'sistem',
          note: `Validasi jadwal, kapasitas (${payload.request.quantityOrParticipants} ${payload.request.unitLabel}), dan stok peralatan lolos.`,
          timestamp: nowIso,
        },
      ],
      messages: [],
      revisionWaitMinutes: 0,
    };

    const adminIds = state.users.filter((u) => u.role === 'admin').map((u) => u.id);
    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
    }));

    pushNotification(
      [currentUser.id],
      ticketId,
      `Permohonan Fasilitas Masuk · ${ticketId}`,
      `${payload.request.facilityName} untuk ${payload.request.date} (${payload.request.startTime}–${payload.request.endTime} WIB) menunggu pemeriksaan Admin TU.`,
      'email'
    );
    pushNotification(
      adminIds,
      ticketId,
      `Peminjaman Baru · ${ticketId}`,
      `${currentUser.name} (${payload.request.applicantCategory}) mengajukan ${payload.request.facilityName}.`,
      'dashboard'
    );

    showToast(`Permohonan fasilitas ${ticketId} berhasil dikirim.`, 'success');
    return { ok: true, ticketId, message: 'Permohonan fasilitas dikirim.' };
  };

  const updateTicketStatus = (
    ticketId: string,
    newStatus: TicketStatus,
    note: string,
    finalLetterFileName?: string
  ) => {
    if (!currentUser) return { ok: false, message: 'Harus login terlebih dahulu.' };
    const ticket = state.tickets.find((t) => t.id === ticketId);
    if (!ticket) return { ok: false, message: 'Tiket tidak ditemukan.' };

    const trimmedNote = note.trim();
    if (newStatus === 'Perlu Revisi' && !trimmedNote) {
      return {
        ok: false,
        message: 'Catatan revisi wajib diisi agar mahasiswa mengetahui bagian yang harus diperbaiki.',
      };
    }
    if (newStatus === 'Ditolak' && !trimmedNote) {
      return {
        ok: false,
        message: 'Alasan penolakan wajib diisi agar tercatat untuk pemohon.',
      };
    }

    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;

        // Calculate revision wait minutes if leaving Perlu Revisi
        let addedRevisionWait = 0;
        if (t.status === 'Perlu Revisi' && newStatus !== 'Perlu Revisi' && t.revisionPausedAt) {
          addedRevisionWait = Math.max(
            1,
            Math.round((Date.now() - new Date(t.revisionPausedAt).getTime()) / 60000)
          );
        }

        return {
          ...t,
          status: newStatus,
          updatedAt: nowIso,
          revisionNote: newStatus === 'Perlu Revisi' ? trimmedNote : t.revisionNote,
          revisionPausedAt: newStatus === 'Perlu Revisi' ? nowIso : undefined,
          revisionWaitMinutes: t.revisionWaitMinutes + addedRevisionWait,
          rejectionReason: newStatus === 'Ditolak' ? trimmedNote : t.rejectionReason,
          finalLetterFile:
            newStatus === 'Selesai' && t.kind === 'surat'
              ? {
                  fileName: finalLetterFileName || `Surat_Resmi_${t.id}.pdf`,
                  letterNumber: `B/${Math.floor(420 + Math.random() * 500)}/UN61.10/FIK/KM/2026`,
                  publishedAt: nowIso,
                  signedBy: 'Dekan Fakultas Ilmu Komputer UPNVJ',
                }
              : t.finalLetterFile,
          history: [
            ...t.history,
            {
              id: `hist-${Date.now()}`,
              status: newStatus,
              actorName: currentUser.name,
              actorRole: currentUser.role,
              note:
                trimmedNote ||
                (newStatus === 'Selesai'
                  ? 'Surat resmi diterbitkan dan tersedia untuk diunduh pemohon.'
                  : `Status diperbarui menjadi ${newStatus}.`),
              timestamp: nowIso,
            },
          ],
        };
      }),
    }));

    // Notifications (F07)
    const notifTitle = `${newStatus} · ${ticketId}`;
    let notifBody = `Status pengajuan "${ticket.title}" berubah menjadi ${newStatus}.`;
    if (newStatus === 'Perlu Revisi') {
      notifBody = `Catatan Admin: "${trimmedNote}". Unggah dokumen revisi pada tiket yang sama.`;
    } else if (newStatus === 'Selesai') {
      notifBody = `Surat Anda telah terbit! Login ke SIGAP FIK untuk mengunduh dokumen resmi.`;
    } else if (newStatus === 'Disetujui') {
      notifBody = `Pimpinan menyetujui permohonan fasilitas Anda.`;
    } else if (newStatus === 'Ditolak') {
      notifBody = `Permohonan ditolak dengan alasan: "${trimmedNote}"`;
    }

    pushNotification(
      [ticket.applicantId],
      ticketId,
      notifTitle,
      notifBody,
      newStatus === 'Selesai' || newStatus === 'Perlu Revisi' || newStatus === 'Disetujui' || newStatus === 'Ditolak'
        ? 'email'
        : 'dashboard'
    );

    if (newStatus === 'Menunggu Persetujuan Pimpinan') {
      const leadershipIds = state.users.filter((u) => u.role === 'pimpinan').map((u) => u.id);
      pushNotification(
        leadershipIds,
        ticketId,
        `Persetujuan Diperlukan · ${ticketId}`,
        `${ticket.title} oleh ${ticket.applicantOrganization || ticket.applicantName} telah diverifikasi Admin TU.`,
        'dashboard'
      );
    }

    showToast(`Status tiket ${ticketId} diubah ke ${newStatus}`, 'success');
    return { ok: true, message: 'Status berhasil diperbarui.' };
  };

  const uploadRevisionAttachment = (
    ticketId: string,
    attachment: { fileName: string; fileSizeMb: number; fileType: string },
    note: string
  ) => {
    if (!currentUser) return { ok: false, message: 'Silakan login terlebih dahulu.' };
    if (attachment.fileSizeMb > 100) {
      return { ok: false, message: 'File revisi melebihi batas 100 MB.' };
    }
    const ticket = state.tickets.find((t) => t.id === ticketId);
    if (!ticket) return { ok: false, message: 'Tiket tidak ditemukan.' };

    const nowIso = new Date().toISOString();
    const nextVersion = ticket.attachments.length + 1;

    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        let addedRevisionWait = 0;
        if (t.revisionPausedAt) {
          addedRevisionWait = Math.max(
            1,
            Math.round((Date.now() - new Date(t.revisionPausedAt).getTime()) / 60000)
          );
        }

        const newAtt: TicketAttachment = {
          id: `att-${Date.now()}`,
          fileName: attachment.fileName,
          fileSizeMb: attachment.fileSizeMb,
          fileType: attachment.fileType,
          uploadedAt: nowIso,
          uploadedBy: currentUser.name,
          version: nextVersion,
          note: note.trim() || `Dokumen revisi v${nextVersion}`,
        };

        return {
          ...t,
          status: 'Sedang Diproses',
          updatedAt: nowIso,
          revisionPausedAt: undefined,
          revisionWaitMinutes: t.revisionWaitMinutes + addedRevisionWait,
          attachments: [...t.attachments, newAtt],
          history: [
            ...t.history,
            {
              id: `hist-${Date.now()}`,
              status: 'Sedang Diproses',
              actorName: currentUser.name,
              actorRole: 'mahasiswa',
              note: `Mengunggah dokumen revisi v${nextVersion} (${attachment.fileName})${note.trim() ? `: ${note.trim()}` : ''}. Penghitung waktu TU dilanjutkan.`,
              timestamp: nowIso,
            },
          ],
        };
      }),
    }));

    const adminIds = state.users.filter((u) => u.role === 'admin').map((u) => u.id);
    pushNotification(
      adminIds,
      ticketId,
      `Revisi Diunggah · ${ticketId}`,
      `${currentUser.name} mengunggah dokumen revisi v${nextVersion} pada tiket yang sama.`,
      'dashboard'
    );

    showToast(`Revisi v${nextVersion} berhasil dikirim pada tiket ${ticketId}.`, 'success');
    return { ok: true, message: 'Revisi berhasil diunggah.' };
  };

  const sendTicketMessage = (ticketId: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    const ticket = state.tickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: nowIso,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderId: currentUser.id,
                  senderName: currentUser.name,
                  senderRole: currentUser.role,
                  text: text.trim(),
                  timestamp: nowIso,
                },
              ],
            }
          : t
      ),
    }));

    if (currentUser.role === 'mahasiswa') {
      const adminIds = state.users.filter((u) => u.role === 'admin').map((u) => u.id);
      pushNotification(
        adminIds,
        ticketId,
        `Pesan Baru · ${ticketId}`,
        `${currentUser.name}: "${text.trim().slice(0, 70)}"`,
        'dashboard'
      );
    } else {
      pushNotification(
        [ticket.applicantId],
        ticketId,
        `Balasan Admin · ${ticketId}`,
        `${currentUser.name}: "${text.trim().slice(0, 70)}"`,
        'dashboard'
      );
    }
  };

  const requestProtectedDownload = (ticketId: string) => {
    const ticket = state.tickets.find((t) => t.id === ticketId);
    if (!ticket) return { allowed: false, message: 'Tiket tidak ditemukan.' };
    if (!currentUser) {
      setPendingDownloadTicketId(ticketId);
      return {
        allowed: false,
        message: 'Tautan unduhan surat mengharuskan login dengan akun pemohon terlebih dahulu.',
      };
    }
    if (currentUser.role === 'mahasiswa' && ticket.applicantId !== currentUser.id) {
      return {
        allowed: false,
        message: 'Akses ditolak: Anda hanya dapat mengunduh surat milik akun Anda sendiri.',
      };
    }
    if (ticket.status !== 'Selesai' || !ticket.finalLetterFile) {
      return { allowed: false, message: 'Surat selesai belum tersedia untuk diunduh.' };
    }
    return { allowed: true, message: 'Surat siap diunduh.' };
  };

  const clearPendingDownload = () => setPendingDownloadTicketId(null);

  const markNotificationRead = (notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, isRead: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipientId === currentUser.id ? { ...n, isRead: true } : n
      ),
    }));
    showToast('Semua notifikasi ditandai telah dibaca.', 'info');
  };

  const saveSchedule = (newSchedule: OperationalSchedule) => {
    setState((prev) => ({ ...prev, schedule: newSchedule }));
    showToast('Jam operasional TU berhasil diperbarui.', 'success');
  };

  const addHoliday = (date: string, name: string, category: 'Nasional' | 'Fakultas') => {
    if (!date || !name.trim()) return;
    setState((prev) => ({
      ...prev,
      holidays: [
        ...prev.holidays,
        { id: `hol-${Date.now()}`, date, name: name.trim(), category },
      ].sort((a, b) => a.date.localeCompare(b.date)),
    }));
    showToast('Hari libur layanan ditambahkan ke kalender.', 'success');
  };

  const removeHoliday = (id: string) => {
    setState((prev) => ({
      ...prev,
      holidays: prev.holidays.filter((h) => h.id !== id),
    }));
    showToast('Tanggal libur dihapus dari kalender.', 'info');
  };

  const saveInventoryItem = (item: FacilityInventoryItem) => {
    setState((prev) => {
      const exists = prev.inventory.some((i) => i.id === item.id);
      return {
        ...prev,
        inventory: exists
          ? prev.inventory.map((i) => (i.id === item.id ? item : i))
          : [...prev.inventory, item],
      };
    });
    showToast(`Data inventaris "${item.name}" diperbarui.`, 'success');
  };

  const toggleInventoryActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) => (i.id === id ? { ...i, isActive: !i.isActive } : i)),
    }));
    showToast('Status ketersediaan fasilitas diperbarui.', 'info');
  };

  const resetDemoData = () => {
    const fresh = buildInitialPersistedState();
    setState(fresh);
    setSelectedTicketId(null);
    setPendingDownloadTicketId(null);
    setActiveTab('home');
    showToast('Seluruh data simulasi SIGAP FIK dikembalikan ke awal.', 'info');
  };

  return (
    <SigapContext.Provider
      value={{
        users: state.users,
        currentUser,
        tickets: state.tickets,
        inventory: state.inventory,
        schedule: state.schedule,
        holidays: state.holidays,
        notifications: state.notifications,
        activeTab,
        selectedTicketId,
        pendingDownloadTicketId,
        toast,
        setActiveTab,
        openTicketDetail,
        closeTicketDetail,
        switchUser,
        logout,
        loginWithEmail,
        registerAccount,
        verifyEmailCode,
        submitLetterTicket,
        validateFacilityBooking,
        submitFacilityTicket,
        updateTicketStatus,
        uploadRevisionAttachment,
        sendTicketMessage,
        requestProtectedDownload,
        clearPendingDownload,
        markNotificationRead,
        markAllNotificationsRead,
        saveSchedule,
        addHoliday,
        removeHoliday,
        saveInventoryItem,
        toggleInventoryActive,
        resetDemoData,
        showToast,
      }}
    >
      {children}
    </SigapContext.Provider>
  );
};

export function useSigap() {
  const ctx = useContext(SigapContext);
  if (!ctx) throw new Error('useSigap must be used within SigapProvider');
  return ctx;
}
