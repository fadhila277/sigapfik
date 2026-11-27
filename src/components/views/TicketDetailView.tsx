import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FileUp,
  MessageSquare,
  PauseCircle,
  Send,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { TicketStatus } from '../../types/sigap';
import { formatDateTimeId, formatShortDate, getSlaBadgeInfo } from '../../utils/dateAndSla';
import { BottomSheet } from '../common/BottomSheet';
import { LetterPreviewSheet } from '../common/LetterPreviewSheet';
import { SlaInlineNotice, StatusBadge } from '../common/StatusBadge';

const ADMIN_LETTER_STATUSES: TicketStatus[] = [
  'Sedang Diproses',
  'Perlu Revisi',
  'Selesai',
  'Dibatalkan',
];

const ADMIN_FACILITY_STATUSES: TicketStatus[] = [
  'Sedang Diproses',
  'Perlu Revisi',
  'Menunggu Persetujuan Pimpinan',
  'Dibatalkan',
];

export const TicketDetailView: React.FC = () => {
  const {
    currentUser,
    tickets,
    holidays,
    selectedTicketId,
    closeTicketDetail,
    updateTicketStatus,
    uploadRevisionAttachment,
    sendTicketMessage,
    requestProtectedDownload,
    showToast,
  } = useSigap();

  const [mobileTab, setMobileTab] = useState<'info' | 'chat'>('info');
  const [chatText, setChatText] = useState('');

  // Modal states
  const [statusSheetOpen, setStatusSheetOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<TicketStatus>('Sedang Diproses');
  const [statusNote, setStatusNote] = useState('');
  const [finalLetterName, setFinalLetterName] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);

  const [revisionSheetOpen, setRevisionSheetOpen] = useState(false);
  const [revFile, setRevFile] = useState<{
    fileName: string;
    fileSizeMb: number;
    fileType: string;
  } | null>(null);
  const [revNote, setRevNote] = useState('');
  const [revError, setRevError] = useState<string | null>(null);

  const [rejectSheetOpen, setRejectSheetOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState<string | null>(null);

  const [previewLetterOpen, setPreviewLetterOpen] = useState(false);

  const ticket = tickets.find((t) => t.id === selectedTicketId);
  if (!ticket || !currentUser) return null;

  const isOwner = ticket.applicantId === currentUser.id;
  const isAdmin = currentUser.role === 'admin';
  const isPimpinan = currentUser.role === 'pimpinan';
  if (!isOwner && !isAdmin && !isPimpinan) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 max-w-md mx-auto">
        <p className="text-base font-bold text-red-700">Akses Ditolak</p>
        <p className="text-xs text-slate-600">
          Anda hanya dapat melihat detail pengajuan milik akun Anda sendiri.
        </p>
        <button
          type="button"
          onClick={closeTicketDetail}
          className="min-h-[44px] px-5 rounded-xl bg-orange-600 text-white text-xs font-semibold"
        >
          Kembali
        </button>
      </div>
    );
  }

  const sla = getSlaBadgeInfo(ticket, holidays);
  const statusOptions =
    ticket.kind === 'surat' ? ADMIN_LETTER_STATUSES : ADMIN_FACILITY_STATUSES;

  const openAdminStatusSheet = () => {
    setNextStatus(
      ticket.status === 'Menunggu Diproses'
        ? 'Sedang Diproses'
        : ticket.kind === 'fasilitas'
        ? 'Menunggu Persetujuan Pimpinan'
        : 'Selesai'
    );
    setStatusNote('');
    setFinalLetterName(`Surat_Resmi_${ticket.id}.pdf`);
    setStatusError(null);
    setStatusSheetOpen(true);
  };

  const handleSaveStatus = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusError(null);
    const res = updateTicketStatus(ticket.id, nextStatus, statusNote, finalLetterName);
    if (!res.ok) {
      setStatusError(res.message);
      return;
    }
    setStatusSheetOpen(false);
  };

  const handleRevisionFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRevError(null);
    const f = e.target.files?.[0];
    if (!f) return;
    const sizeMb = Number((f.size / (1024 * 1024)).toFixed(2));
    if (sizeMb > 100) {
      setRevError(`Ukuran file ${sizeMb} MB melebihi batas maksimal 100 MB.`);
      return;
    }
    setRevFile({
      fileName: f.name,
      fileSizeMb: Math.max(0.1, sizeMb),
      fileType: f.type || 'application/pdf',
    });
  };

  const handleSubmitRevision = (e: React.FormEvent) => {
    e.preventDefault();
    setRevError(null);
    if (!revFile) {
      setRevError('Pilih atau unggah dokumen PDF revisi terlebih dahulu.');
      return;
    }
    const res = uploadRevisionAttachment(ticket.id, revFile, revNote);
    if (!res.ok) {
      setRevError(res.message);
      return;
    }
    setRevisionSheetOpen(false);
    setRevFile(null);
    setRevNote('');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    sendTicketMessage(ticket.id, chatText);
    setChatText('');
  };

  const handleDownloadLetter = () => {
    const check = requestProtectedDownload(ticket.id);
    if (!check.allowed) {
      showToast(check.message, 'error');
      return;
    }
    setPreviewLetterOpen(true);
  };

  const handlePimpinanReject = (e: React.FormEvent) => {
    e.preventDefault();
    setRejectError(null);
    const res = updateTicketStatus(ticket.id, 'Ditolak', rejectReason);
    if (!res.ok) {
      setRejectError(res.message);
      return;
    }
    setRejectSheetOpen(false);
    setRejectReason('');
  };

  const ChatPanel = (
    <div className="rounded-2xl border border-slate-200 bg-white flex flex-col overflow-hidden h-[520px] lg:h-[580px]">
      <div className="px-5 py-4 border-b border-slate-100 shrink-0">
        <h2 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-orange-600" />
          <span>Percakapan Tiket ({ticket.messages.length})</span>
        </h2>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Terhubung langsung ke tiket <span className="font-mono font-semibold">{ticket.id}</span>{' '}
          agar konteks dokumen terjaga.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto mobile-scroll p-4 space-y-3 bg-slate-50/50">
        {ticket.messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 text-xs text-slate-500">
            <MessageSquare className="w-8 h-8 text-slate-300 mb-2" />
            Belum ada pesan pada tiket ini. Kirim pesan untuk berkomunikasi langsung dengan{' '}
            {isAdmin ? 'pemohon' : 'Admin TU'}.
          </div>
        ) : (
          ticket.messages.map((m) => {
            const mine = m.senderId === currentUser.id;
            return (
              <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs space-y-1 ${
                    mine
                      ? 'bg-orange-600 text-white rounded-br-xs'
                      : 'bg-white border border-slate-200 text-slate-900 rounded-bl-xs'
                  }`}
                >
                  <p
                    className={`text-[10px] font-semibold ${
                      mine ? 'text-orange-100' : 'text-orange-700'
                    }`}
                  >
                    {m.senderName} ({m.senderRole === 'admin' ? 'Admin TU' : 'Pemohon'})
                  </p>
                  <p className="leading-relaxed">{m.text}</p>
                  <p
                    className={`text-[10px] tabular-nums ${
                      mine ? 'text-orange-100/80' : 'text-slate-400'
                    }`}
                  >
                    {formatDateTimeId(m.timestamp)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleSendMessage}
        className="p-3 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={chatText}
          onChange={(e) => setChatText(e.target.value)}
          placeholder={`Tulis pesan untuk tiket ${ticket.id}...`}
          className="flex-1 min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:bg-white focus:border-orange-500 focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-[42px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center gap-1.5 text-xs font-semibold transition shrink-0"
          aria-label="Kirim pesan"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Kirim</span>
        </button>
      </form>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Top Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeTicketDetail}
            className="min-h-[36px] inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-orange-600"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar</span>
          </button>

          {/* Desktop Role Action Buttons */}
          {isAdmin &&
            ticket.status !== 'Selesai' &&
            ticket.status !== 'Disetujui' &&
            ticket.status !== 'Ditolak' && (
              <button
                type="button"
                onClick={openAdminStatusSheet}
                className="min-h-[40px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs shadow-xs transition whitespace-nowrap"
              >
                Perbarui Status / Minta Revisi
              </button>
            )}

          {isPimpinan &&
            ticket.kind === 'fasilitas' &&
            ticket.status === 'Menunggu Persetujuan Pimpinan' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRejectReason('');
                    setRejectError(null);
                    setRejectSheetOpen(true);
                  }}
                  className="min-h-[40px] px-4 rounded-xl border border-red-300 bg-red-50 hover:bg-red-100 text-red-800 font-semibold text-xs flex items-center gap-1.5 transition"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Tolak</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateTicketStatus(
                      ticket.id,
                      'Disetujui',
                      'Disetujui oleh Pimpinan FIK. Peminjaman fasilitas diizinkan sesuai jadwal.'
                    )
                  }
                  className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Setujui Fasilitas</span>
                </button>
              </div>
            )}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono font-bold text-orange-700 tabular-nums">{ticket.id}</span>
            <span aria-hidden="true">·</span>
            <span>{ticket.kind === 'surat' ? ticket.serviceGroup : 'Peminjaman Fasilitas'}</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
            {ticket.title}
          </h1>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <StatusBadge status={ticket.status} />
            <SlaInlineNotice
              slaState={sla.slaState}
              slaLabel={sla.slaLabel}
              reminderTag={sla.reminderTag}
              showReminder={isAdmin}
            />
          </div>
        </div>

        {/* Mobile-only Tab Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl lg:hidden">
          <button
            type="button"
            onClick={() => setMobileTab('info')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              mobileTab === 'info'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Ringkasan & Berkas</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('chat')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              mobileTab === 'chat'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Percakapan ({ticket.messages.length})</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Content (Side-by-side on Desktop >= lg) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Details Column */}
        <div
          className={`lg:col-span-7 space-y-5 ${
            mobileTab === 'chat' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Revision Callout */}
          {ticket.status === 'Perlu Revisi' && ticket.revisionNote && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-rose-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Catatan Revisi Admin TU</span>
                </span>
                <span className="text-xs text-rose-700 font-medium inline-flex items-center gap-1">
                  <PauseCircle className="w-3.5 h-3.5" />
                  Timer TU Dijeda
                </span>
              </div>
              <p className="text-xs sm:text-sm text-rose-900 leading-relaxed">
                {ticket.revisionNote}
              </p>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setRevError(null);
                    setRevFile(null);
                    setRevNote('');
                    setRevisionSheetOpen(true);
                  }}
                  className="min-h-[44px] px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition"
                >
                  <FileUp className="w-4 h-4" />
                  <span>Unggah Revisi pada Tiket Ini</span>
                </button>
              )}
            </div>
          )}

          {ticket.status === 'Ditolak' && ticket.rejectionReason && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 space-y-1.5">
              <p className="text-sm font-bold text-red-900 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-600" />
                <span>Alasan Penolakan Pimpinan</span>
              </p>
              <p className="text-xs sm:text-sm text-red-800 leading-relaxed">
                {ticket.rejectionReason}
              </p>
            </div>
          )}

          {/* Completed Letter Download */}
          {ticket.status === 'Selesai' && ticket.finalLetterFile && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-bold text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Surat Resmi Siap Diunduh</span>
                </p>
                <p className="text-xs font-mono text-emerald-800 tabular-nums">
                  {ticket.finalLetterFile.letterNumber} · {ticket.finalLetterFile.fileName}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadLetter}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Lihat & Unduh Surat</span>
              </button>
            </div>
          )}

          {/* Unified Applicant & Submission Metadata */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-orange-600" />
              <span>Identitas Pemohon & Detail Pengajuan</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Pemohon</p>
                <p className="font-semibold text-slate-900 mt-0.5">{ticket.applicantName}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">NIM / Prodi</p>
                <p className="font-mono text-slate-800 tabular-nums mt-0.5">
                  {ticket.applicantIdentifier} · {ticket.applicantProdi}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Asal / Organisasi</p>
                <p className="font-medium text-slate-900 mt-0.5">
                  {ticket.applicantOrganization || 'Mahasiswa FIK'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Waktu Penanganan vs Revisi</p>
                <p className="font-semibold text-slate-900 tabular-nums mt-0.5">
                  Hari kerja ke-{sla.workingDays} · Revisi{' '}
                  {ticket.revisionWaitMinutes > 0
                    ? `${Math.round(ticket.revisionWaitMinutes / 60)} jam`
                    : '0 mnt'}
                </p>
              </div>
            </div>

            {ticket.submittedOutsideHours && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-800">
                Dikirim di luar jam operasional TU · Masuk antrean hari kerja berikutnya.
              </div>
            )}

            {ticket.facilityRequest && (
              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Fasilitas</span>
                  <span className="font-semibold text-slate-900">
                    {ticket.facilityRequest.facilityName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Waktu</span>
                  <span className="font-mono text-slate-900 tabular-nums">
                    {formatShortDate(ticket.facilityRequest.date)} ·{' '}
                    {ticket.facilityRequest.startTime}–{ticket.facilityRequest.endTime} WIB
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Kapasitas / Kategori</span>
                  <span className="text-slate-900">
                    {ticket.facilityRequest.quantityOrParticipants}{' '}
                    {ticket.facilityRequest.unitLabel} ·{' '}
                    {ticket.facilityRequest.applicantCategory}
                  </span>
                </div>
                {ticket.facilityRequest.equipmentNeeds &&
                  ticket.facilityRequest.equipmentNeeds.length > 0 && (
                    <div className="pt-1">
                      <span className="text-slate-500 block mb-1">Peralatan Tambahan:</span>
                      <p className="text-xs font-medium text-slate-800">
                        {ticket.facilityRequest.equipmentNeeds
                          .map((e) => `${e.name} (${e.quantity} unit)`)
                          .join(' · ')}
                      </p>
                    </div>
                  )}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              {Object.entries(ticket.formValues).map(([k, v]) => (
                <div key={k} className="text-xs">
                  <p className="text-slate-500 capitalize">{k}</p>
                  <p className="text-slate-900 font-medium leading-relaxed mt-0.5">{v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Attachments & Revision History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Dokumen & Riwayat Versi ({ticket.attachments.length})
            </h2>
            <div className="divide-y divide-slate-100">
              {ticket.attachments.map((att) => (
                <div key={att.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 truncate">
                      v{att.version} · {att.fileName}
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
                      {att.fileSizeMb} MB
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {att.uploadedBy} · {formatDateTimeId(att.uploadedAt)}
                  </p>
                  {att.note && <p className="text-xs text-slate-600 italic">{att.note}</p>}
                </div>
              ))}
            </div>
          </div>

          {/* Status History Timeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-600" />
              <span>Riwayat Perubahan Status</span>
            </h2>
            <div className="divide-y divide-slate-100">
              {[...ticket.history].reverse().map((h) => (
                <div key={h.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{h.status}</span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {formatDateTimeId(h.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{h.note}</p>
                  <p className="text-[11px] text-slate-400">Oleh {h.actorName}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sticky Chat Column */}
        <div
          className={`lg:col-span-5 lg:sticky lg:top-24 ${
            mobileTab === 'chat' ? 'block' : 'hidden lg:block'
          }`}
        >
          {ChatPanel}
        </div>
      </div>

      {/* Admin Status Update Modal */}
      <BottomSheet
        open={statusSheetOpen}
        onClose={() => setStatusSheetOpen(false)}
        title="Perbarui Status Pengajuan"
        subtitle={ticket.id}
      >
        <form onSubmit={handleSaveStatus} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Pilih Status Baru</label>
            <div className="grid grid-cols-1 gap-1.5">
              {statusOptions.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setNextStatus(st);
                    setStatusError(null);
                  }}
                  className={`min-h-[44px] px-3.5 rounded-xl border text-left text-xs font-semibold transition ${
                    nextStatus === st
                      ? 'border-orange-500 bg-orange-50 text-orange-900'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {nextStatus === 'Perlu Revisi' && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-[11px] text-rose-800">
              Catatan revisi wajib diisi. Saat status menjadi Perlu Revisi, penghitung waktu
              internal TU otomatis dijeda.
            </div>
          )}

          {nextStatus === 'Selesai' && ticket.kind === 'surat' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Nama File Surat Selesai (PDF)
              </label>
              <input
                type="text"
                value={finalLetterName}
                onChange={(e) => setFinalLetterName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
                required
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Catatan Admin {nextStatus === 'Perlu Revisi' ? '(Wajib)' : '(Opsional)'}
            </label>
            <textarea
              rows={3}
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder={
                nextStatus === 'Perlu Revisi'
                  ? 'Jelaskan dokumen atau informasi yang harus diperbaiki mahasiswa...'
                  : 'Tambahkan keterangan tindak lanjut untuk mahasiswa...'
              }
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:border-orange-500 focus:outline-none"
            />
          </div>

          {statusError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
              {statusError}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm"
          >
            Simpan Perubahan Status
          </button>
        </form>
      </BottomSheet>

      {/* Student Revision Upload Modal */}
      <BottomSheet
        open={revisionSheetOpen}
        onClose={() => setRevisionSheetOpen(false)}
        title="Unggah Dokumen Revisi"
        subtitle={`Tetap pada tiket ${ticket.id}`}
      >
        <form onSubmit={handleSubmitRevision} className="space-y-4">
          <div className="rounded-xl bg-orange-50 border border-orange-200 p-3 text-xs text-orange-900 leading-relaxed">
            Dokumen perbaikan akan tersimpan sebagai versi terbaru pada tiket{' '}
            <span className="font-mono font-bold">{ticket.id}</span> tanpa perlu membuat pengajuan
            baru.
          </div>

          <label className="min-h-[84px] rounded-xl border border-dashed border-orange-300 bg-orange-50/40 p-4 flex flex-col items-center justify-center gap-1 cursor-pointer text-center">
            <FileUp className="w-5 h-5 text-orange-600" />
            <span className="text-xs font-semibold text-orange-800">
              {revFile ? revFile.fileName : 'Pilih PDF Revisi (Maks. 100 MB)'}
            </span>
            {revFile && (
              <span className="text-[11px] text-slate-500 tabular-nums">
                {revFile.fileSizeMb} MB
              </span>
            )}
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleRevisionFileChange}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={() =>
              setRevFile({
                fileName: `Revisi_v${ticket.attachments.length + 1}_${ticket.id}.pdf`,
                fileSizeMb: 4.1,
                fileType: 'application/pdf',
              })
            }
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700"
          >
            Pakai Contoh File Revisi (4.1 MB)
          </button>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Catatan Perbaikan (Opsional)
            </label>
            <textarea
              rows={2}
              value={revNote}
              onChange={(e) => setRevNote(e.target.value)}
              placeholder="Contoh: Sudah melengkapi alamat instansi dan tanda tangan dosen."
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:border-orange-500 focus:outline-none"
            />
          </div>

          {revError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
              {revError}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm"
          >
            Kirim Dokumen Revisi
          </button>
        </form>
      </BottomSheet>

      {/* Pimpinan Rejection Reason Modal */}
      <BottomSheet
        open={rejectSheetOpen}
        onClose={() => setRejectSheetOpen(false)}
        title="Tolak Permohonan Fasilitas"
        subtitle="Alasan penolakan wajib diisi agar diketahui pemohon"
      >
        <form onSubmit={handlePimpinanReject} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Alasan Penolakan (Wajib)
            </label>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Tuliskan alasan penolakan atau saran penjadwalan ulang..."
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:border-red-500 focus:outline-none"
            />
          </div>
          {rejectError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
              {rejectError}
            </div>
          )}
          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm"
          >
            Simpan Keputusan Penolakan
          </button>
        </form>
      </BottomSheet>

      {/* Protected Letter Download Sheet */}
      <LetterPreviewSheet
        ticket={ticket}
        open={previewLetterOpen}
        onClose={() => setPreviewLetterOpen(false)}
        onDownloaded={() => {
          showToast('Surat resmi berhasil diunduh.', 'success');
          setPreviewLetterOpen(false);
        }}
      />
    </div>
  );
};
