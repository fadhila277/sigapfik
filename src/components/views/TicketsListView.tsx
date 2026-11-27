import React, { useMemo, useState } from 'react';
import {
  BellRing,
  ChevronRight,
  Filter,
  FolderOpen,
  MessageSquare,
  Search,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { TicketStatus } from '../../types/sigap';
import { formatDateTimeId, getSlaBadgeInfo } from '../../utils/dateAndSla';
import { SlaInlineNotice, StatusBadge } from '../common/StatusBadge';

const STATUS_FILTERS: ('Semua' | TicketStatus)[] = [
  'Semua',
  'Menunggu Diproses',
  'Sedang Diproses',
  'Perlu Revisi',
  'Menunggu Persetujuan Pimpinan',
  'Disetujui',
  'Selesai',
  'Ditolak',
];

export const TicketsListView: React.FC = () => {
  const { currentUser, tickets, holidays, openTicketDetail } = useSigap();

  const [statusFilter, setStatusFilter] = useState<'Semua' | TicketStatus>('Semua');
  const [kindFilter, setKindFilter] = useState<'semua' | 'surat' | 'fasilitas'>('semua');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showFilters, setShowFilters] = useState<boolean>(false);

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';
  const isPimpinan = currentUser.role === 'pimpinan';

  const scopedTickets = useMemo(() => {
    if (isAdmin) return tickets;
    if (isPimpinan) return tickets.filter((t) => t.kind === 'fasilitas');
    return tickets.filter((t) => t.applicantId === currentUser.id);
  }, [tickets, isAdmin, isPimpinan, currentUser.id]);

  const filteredTickets = useMemo(() => {
    return scopedTickets.filter((t) => {
      if (statusFilter !== 'Semua' && t.status !== statusFilter) return false;
      if (kindFilter !== 'semua' && t.kind !== kindFilter) return false;
      if (dateFrom) {
        const createdDate = t.createdAt.slice(0, 10);
        if (createdDate < dateFrom) return false;
      }
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const haystack = [
          t.id,
          t.title,
          t.applicantName,
          t.applicantOrganization || '',
          t.serviceGroup || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [scopedTickets, statusFilter, kindFilter, dateFrom, searchQuery]);

  const untouchedCount = scopedTickets.filter((t) => t.status === 'Menunggu Diproses').length;
  const approachingOrLateCount = scopedTickets.filter((t) => {
    const sla = getSlaBadgeInfo(t, holidays);
    return sla.slaState === 'approaching' || sla.slaState === 'overdue';
  }).length;
  const revisionCount = scopedTickets.filter((t) => t.status === 'Perlu Revisi').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            {isAdmin
              ? 'Antrean Layanan Admin/TU'
              : isPimpinan
              ? 'Daftar Permohonan Fasilitas'
              : 'Tracking Pengajuan Saya'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {isAdmin
              ? 'Kelola pengajuan masuk, penanda belum ditangani, serta pengingat keterlambatan SLA.'
              : isPimpinan
              ? 'Pantau seluruh permohonan fasilitas yang menunggu atau telah diputuskan.'
              : 'Lacak posisi surat, catatan revisi, komunikasi admin, dan unduh surat selesai.'}
          </p>
        </div>

        {/* Search + Filter Toggle */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAdmin
                  ? 'Cari tiket, pemohon, Ormawa...'
                  : 'Cari nomor tiket atau layanan...'
              }
              className="w-full min-h-[42px] pl-10 pr-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`min-h-[42px] px-3.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
              showFilters || kindFilter !== 'semua' || dateFrom
                ? 'border-orange-500 bg-orange-50 text-orange-700'
                : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* Admin Queue Summary Strip (F04) */}
      {isAdmin && (
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setStatusFilter('Menunggu Diproses')}
            className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-left hover:border-orange-300 transition"
          >
            <p className="text-xs font-medium text-orange-800">Belum Diproses</p>
            <p className="font-display text-2xl font-bold text-orange-900 tabular-nums mt-0.5">
              {untouchedCount}
            </p>
          </button>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Batas Estimasi SLA</p>
            <p className="font-display text-2xl font-bold text-amber-700 tabular-nums mt-0.5">
              {approachingOrLateCount}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStatusFilter('Perlu Revisi')}
            className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-orange-300 transition"
          >
            <p className="text-xs font-medium text-slate-500">Menunggu Revisi</p>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              {revisionCount}
            </p>
          </button>
        </div>
      )}

      {/* Expandable Multi-Filter Panel (FR-04.2) */}
      {showFilters && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">Jenis Layanan</p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['semua', 'surat', 'fasilitas'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`min-h-[40px] rounded-xl text-xs font-medium capitalize transition ${
                    kindFilter === k
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {k === 'semua' ? 'Semua' : k === 'surat' ? 'Surat' : 'Fasilitas'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Mulai Tanggal Pengajuan
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
              />
              {dateFrom && (
                <button
                  type="button"
                  onClick={() => setDateFrom('')}
                  className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Horizontal Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition ${
              statusFilter === st
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-orange-300'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Empty State */}
      {filteredTickets.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <FolderOpen className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">Tidak ada pengajuan yang cocok</p>
          <p className="text-xs text-slate-500">
            Ubah kata kunci pencarian atau pilih filter status lain.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Structured Table */}
          <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">ID Tiket</th>
                    <th className="py-3 px-4">Layanan & Pemohon</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-4 whitespace-nowrap">Estimasi SLA</th>
                    <th className="py-3 px-4 whitespace-nowrap">Diperbarui</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredTickets.map((ticket) => {
                    const sla = getSlaBadgeInfo(ticket, holidays);
                    const isUntouched = isAdmin && ticket.status === 'Menunggu Diproses';
                    return (
                      <tr
                        key={ticket.id}
                        onClick={() => openTicketDetail(ticket.id)}
                        className={`cursor-pointer transition ${
                          isUntouched
                            ? 'bg-orange-50/40 hover:bg-orange-50/80'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3.5 px-4 align-top whitespace-nowrap">
                          <span className="font-mono font-bold text-slate-800 tabular-nums">
                            {ticket.id}
                          </span>
                          {isUntouched && (
                            <p className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-700 mt-1 block">
                              <BellRing className="w-3 h-3" />
                              Baru
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 align-top">
                          <p className="text-sm font-bold text-slate-900 leading-snug">
                            {ticket.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {ticket.applicantName} ·{' '}
                            {ticket.applicantOrganization || ticket.applicantProdi}
                            {ticket.messages.length > 0 && (
                              <span className="inline-flex items-center gap-1 ml-2 text-slate-600 font-medium">
                                · <MessageSquare className="w-3 h-3" /> {ticket.messages.length}
                              </span>
                            )}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 align-top whitespace-nowrap">
                          <StatusBadge status={ticket.status} compact />
                        </td>
                        <td className="py-3.5 px-4 align-top whitespace-nowrap">
                          <SlaInlineNotice
                            slaState={sla.slaState}
                            slaLabel={sla.slaLabel}
                            reminderTag={sla.reminderTag}
                            showReminder={isAdmin}
                          />
                        </td>
                        <td className="py-3.5 px-4 align-top whitespace-nowrap text-slate-500 tabular-nums">
                          {formatDateTimeId(ticket.updatedAt)}
                        </td>
                        <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openTicketDetail(ticket.id);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-orange-300 text-xs font-semibold text-slate-700"
                          >
                            <span>Detail</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-2.5">
            {filteredTickets.map((ticket) => {
              const sla = getSlaBadgeInfo(ticket, holidays);
              const isUntouched = isAdmin && ticket.status === 'Menunggu Diproses';
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => openTicketDetail(ticket.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition flex items-start justify-between gap-3 ${
                    isUntouched
                      ? 'border-orange-300 bg-orange-50/40 hover:border-orange-400'
                      : 'border-slate-200 bg-white hover:border-orange-300'
                  }`}
                >
                  <div className="min-w-0 space-y-1.5 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                        {ticket.id}
                      </span>
                      {isUntouched && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-700">
                          <BellRing className="w-3 h-3" />
                          <span>Baru · Belum Ditangani</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-1">
                      {ticket.title}
                    </h3>

                    <p className="text-[11px] text-slate-500 truncate">
                      {ticket.applicantName} ·{' '}
                      {ticket.applicantOrganization || ticket.applicantProdi}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <StatusBadge status={ticket.status} compact />
                      <SlaInlineNotice
                        slaState={sla.slaState}
                        slaLabel={sla.slaLabel}
                        reminderTag={sla.reminderTag}
                        showReminder={isAdmin}
                      />
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-0.5">
                      <span>{formatDateTimeId(ticket.updatedAt)}</span>
                      {ticket.messages.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                            <MessageSquare className="w-3 h-3" />
                            {ticket.messages.length} pesan
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
