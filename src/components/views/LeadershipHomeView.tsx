import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  FolderOpen,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { formatShortDate } from '../../utils/dateAndSla';
import { BottomSheet } from '../common/BottomSheet';
import { StatusBadge } from '../common/StatusBadge';

export const LeadershipHomeView: React.FC = () => {
  const { currentUser, tickets, openTicketDetail, updateTicketStatus } = useSigap();

  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState<string | null>(null);

  if (!currentUser) return null;

  const facilityTickets = tickets.filter((t) => t.kind === 'fasilitas');
  const pendingApproval = facilityTickets.filter(
    (t) => t.status === 'Menunggu Persetujuan Pimpinan'
  );
  const decided = facilityTickets.filter(
    (t) => t.status === 'Disetujui' || t.status === 'Ditolak'
  );

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTargetId) return;
    setRejectError(null);
    const res = updateTicketStatus(rejectTargetId, 'Ditolak', rejectReason);
    if (!res.ok) {
      setRejectError(res.message);
      return;
    }
    setRejectTargetId(null);
    setRejectReason('');
  };

  return (
    <div className="space-y-6">
      {/* Pimpinan Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-orange-600 via-orange-600 to-amber-600 text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs text-orange-100 font-medium">Portal Persetujuan Pimpinan FIK</p>
          <h1 className="font-display text-2xl font-bold leading-snug">{currentUser.name}</h1>
          <p className="text-xs sm:text-sm text-orange-50/90 leading-relaxed max-w-2xl">
            {currentUser.prodiOrUnit} · Keputusan persetujuan atau penolakan fasilitas langsung
            diterima pemohon beserta notifikasi email kampus.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="rounded-xl bg-white/15 border border-white/20 px-4 py-3">
            <p className="text-[11px] text-orange-100 font-medium">Menunggu Keputusan</p>
            <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
              {pendingApproval.length}
            </p>
          </div>
          <div className="rounded-xl bg-white/15 border border-white/20 px-4 py-3">
            <p className="text-[11px] text-orange-100 font-medium">Sudah Diputuskan</p>
            <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
              {decided.length}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Pending Decisions */}
        <div className="lg:col-span-8 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-orange-600" />
            <span>Antrean Persetujuan Fasilitas</span>
          </h2>

          {pendingApproval.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
              <FolderOpen className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                Tidak ada permohonan menunggu keputusan
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
              {pendingApproval.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <span className="font-mono text-xs font-bold text-orange-700 tabular-nums">
                        {t.id}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        {t.facilityRequest?.facilityName}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {t.facilityRequest?.activityName} ·{' '}
                        <span className="font-semibold">{t.applicantOrganization}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openTicketDetail(t.id)}
                      className="min-h-[38px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 shrink-0 transition"
                    >
                      <span>Detail</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {t.facilityRequest && (
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <p className="font-mono tabular-nums">
                        {formatShortDate(t.facilityRequest.date)} · {t.facilityRequest.startTime}–
                        {t.facilityRequest.endTime} WIB
                      </p>
                      <p className="sm:text-right">
                        {t.applicantName} ({t.facilityRequest.applicantCategory}) ·{' '}
                        {t.facilityRequest.quantityOrParticipants} {t.facilityRequest.unitLabel}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setRejectTargetId(t.id);
                        setRejectReason('');
                        setRejectError(null);
                      }}
                      className="min-h-[44px] rounded-xl border border-red-300 bg-red-50 hover:bg-red-100 text-red-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Tolak Permohonan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateTicketStatus(
                          t.id,
                          'Disetujui',
                          'Disetujui oleh Pimpinan FIK. Fasilitas dapat digunakan sesuai jadwal.'
                        )
                      }
                      className="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Setujui Fasilitas</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Decided History */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-500" />
            <span>Keputusan Terbaru</span>
          </h2>
          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 overflow-hidden">
            {decided.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => openTicketDetail(t.id)}
                className="w-full p-4 text-left hover:bg-slate-50 flex items-center justify-between gap-3 transition"
              >
                <div className="min-w-0 space-y-1.5">
                  <p className="text-xs font-bold text-slate-900 truncate">{t.title}</p>
                  <p className="text-[11px] text-slate-500 truncate font-mono tabular-nums">
                    {t.applicantOrganization} · {t.id}
                  </p>
                  <StatusBadge status={t.status} compact />
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mandatory Rejection Reason Modal */}
      <BottomSheet
        open={!!rejectTargetId}
        onClose={() => setRejectTargetId(null)}
        title="Tolak Permohonan Fasilitas"
        subtitle={`${rejectTargetId || ''} · Alasan penolakan wajib diisi`}
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Tuliskan alasan penolakan yang akan ditampilkan ke mahasiswa..."
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:border-red-500 focus:outline-none"
          />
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
    </div>
  );
};
