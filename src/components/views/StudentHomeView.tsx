import React from 'react';
import {
  AlertTriangle,
  Building2,
  ChevronRight,
  Clock,
  FileText,
  FolderOpen,
  MessageSquare,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { checkOperationalStatus, formatDateTimeId, getSlaBadgeInfo } from '../../utils/dateAndSla';
import { SlaInlineNotice, StatusBadge } from '../common/StatusBadge';

export const StudentHomeView: React.FC = () => {
  const {
    currentUser,
    tickets,
    schedule,
    holidays,
    setActiveTab,
    openTicketDetail,
  } = useSigap();

  if (!currentUser) return null;

  const myTickets = tickets.filter((t) => t.applicantId === currentUser.id);
  const activeCount = myTickets.filter(
    (t) =>
      t.status === 'Menunggu Diproses' ||
      t.status === 'Sedang Diproses' ||
      t.status === 'Menunggu Persetujuan Pimpinan'
  ).length;
  const actionOrDoneCount = myTickets.filter(
    (t) => t.status === 'Perlu Revisi' || t.status === 'Selesai' || t.status === 'Disetujui'
  ).length;
  const needsRevision = myTickets.find((t) => t.status === 'Perlu Revisi');

  const opStatus = checkOperationalStatus(new Date(), schedule, holidays);

  return (
    <div className="space-y-6">
      {/* Top Row: Focal Hero + Right Operational & Metrics Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Iconic Orange Focal Hero Card */}
        <div className="lg:col-span-8 rounded-2xl bg-gradient-to-br from-orange-600 via-orange-600 to-amber-600 text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs text-orange-100 font-medium">
              {currentUser.prodiOrUnit} · {currentUser.organization || 'FIK UPNVJ'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-snug text-balance">
              Selamat datang, {currentUser.name}
            </h1>
            <p className="text-sm text-orange-50/90 leading-relaxed max-w-xl">
              Ajukan surat administrasi akademik maupun kemahasiswaan, pantau progres 8 status,
              dan ajukan peminjaman ruangan serta peralatan dalam satu gerbang terpusat.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('services')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-orange-700 font-semibold text-sm flex items-center justify-center gap-2 shadow-xs hover:bg-orange-50 active:scale-[0.98] transition whitespace-nowrap"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Ajukan Surat Administrasi</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('facility')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-700/80 border border-orange-400/40 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-orange-700 active:scale-[0.98] transition whitespace-nowrap"
            >
              <Building2 className="w-4 h-4 shrink-0" />
              <span>Pinjam Fasilitas FIK</span>
            </button>
          </div>
        </div>

        {/* Right Summary Stack */}
        <div className="lg:col-span-4 flex flex-col gap-4 justify-between">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                opStatus.isOpen ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'
              }`}
            >
              <Clock className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900">{opStatus.label}</p>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{opStatus.detail}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 flex-1">
            <button
              type="button"
              onClick={() => setActiveTab('tickets')}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-orange-300 transition flex flex-col justify-between"
            >
              <p className="text-xs font-medium text-slate-500">Dalam Antrean</p>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-1">
                  {activeCount}
                </p>
                <p className="text-[11px] text-orange-600 font-medium mt-1">Est. 3–4 hari kerja</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tickets')}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-orange-300 transition flex flex-col justify-between"
            >
              <p className="text-xs font-medium text-slate-500">Revisi & Selesai</p>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-1">
                  {actionOrDoneCount}
                </p>
                <p className="text-[11px] text-slate-500 font-medium mt-1">Lihat riwayat</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Revision Alert Banner if Student has Perlu Revisi */}
      {needsRevision && (
        <button
          type="button"
          onClick={() => openTicketDetail(needsRevision.id)}
          className="w-full text-left rounded-2xl border border-rose-200 bg-rose-50/70 hover:bg-rose-50 p-4 sm:p-5 flex items-center justify-between gap-4 transition"
        >
          <div className="flex items-start gap-3 min-w-0">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-bold text-rose-900">
                Revisi Diperlukan pada Tiket <span className="font-mono">{needsRevision.id}</span>
              </p>
              <p className="text-xs text-rose-800 line-clamp-2 leading-relaxed">
                {needsRevision.revisionNote}
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-rose-700 whitespace-nowrap shrink-0">
            Unggah Revisi
            <ChevronRight className="w-4 h-4" />
          </span>
        </button>
      )}

      {/* Main Bottom Row: Recent Tickets (8 cols) + Service Groups (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">Pengajuan Terbaru</h2>
            <button
              type="button"
              onClick={() => setActiveTab('tickets')}
              className="min-h-[36px] px-2 text-xs font-semibold text-orange-600 hover:text-orange-700"
            >
              Lihat Semua Pengajuan
            </button>
          </div>

          {myTickets.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
              <FolderOpen className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">Belum ada pengajuan</p>
              <p className="text-xs text-slate-500">
                Mulai ajukan surat administrasi atau peminjaman ruangan melalui menu di samping.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 overflow-hidden">
              {myTickets.slice(0, 5).map((ticket) => {
                const sla = getSlaBadgeInfo(ticket, holidays);
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => openTicketDetail(ticket.id)}
                    className="w-full p-4 sm:px-5 text-left hover:bg-slate-50/80 transition flex items-start sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-orange-700 tabular-nums">
                          {ticket.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ticket.kind === 'surat' ? ticket.serviceGroup : 'Fasilitas'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatDateTimeId(ticket.updatedAt)}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-1">
                        {ticket.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                        <StatusBadge status={ticket.status} compact />
                        <SlaInlineNotice slaState={sla.slaState} slaLabel={sla.slaLabel} />
                        {ticket.messages.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-600 font-medium tabular-nums">
                            <MessageSquare className="w-3 h-3" />
                            {ticket.messages.length} pesan
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Service Group Shortcuts */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900">
            Kelompok Layanan New FIK
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            {[
              {
                name: 'Administrasi Kemahasiswaan',
                desc: 'Surat aktif kuliah, beasiswa, dan dispensasi.',
              },
              {
                name: 'Riset / KP / Magang',
                desc: 'Pengantar magang industri, KP, dan observasi.',
              },
              {
                name: 'Proposal',
                desc: 'Pengesahan proposal kegiatan Ormawa/KSM & riset.',
              },
              {
                name: 'Tugas Akhir / Skripsi',
                desc: 'Izin pengambilan data dan pengantar sidang.',
              },
            ].map((grp) => (
              <button
                key={grp.name}
                type="button"
                onClick={() => setActiveTab('services')}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-orange-300 hover:bg-orange-50/40 transition flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">{grp.name}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{grp.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
