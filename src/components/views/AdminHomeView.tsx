import React from 'react';
import {
  AlertTriangle,
  BellRing,
  CalendarCog,
  ChevronRight,
  Clock,
  Layers,
  Package,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { checkOperationalStatus, getSlaBadgeInfo } from '../../utils/dateAndSla';
import { SlaInlineNotice, StatusBadge } from '../common/StatusBadge';

export const AdminHomeView: React.FC = () => {
  const {
    currentUser,
    tickets,
    schedule,
    holidays,
    setActiveTab,
    openTicketDetail,
  } = useSigap();

  if (!currentUser) return null;

  const opStatus = checkOperationalStatus(new Date(), schedule, holidays);
  const untouched = tickets.filter((t) => t.status === 'Menunggu Diproses');
  const inProgress = tickets.filter((t) => t.status === 'Sedang Diproses');
  const waitingLeader = tickets.filter((t) => t.status === 'Menunggu Persetujuan Pimpinan');
  const overdueOrApproaching = tickets.filter((t) => {
    const sla = getSlaBadgeInfo(t, holidays);
    return sla.slaState === 'overdue' || sla.slaState === 'approaching';
  });

  const priorityQueue = [
    ...untouched,
    ...overdueOrApproaching.filter((o) => o.status !== 'Menunggu Diproses'),
  ];

  return (
    <div className="space-y-6">
      {/* Admin Hero Summary */}
      <div className="rounded-2xl bg-gradient-to-br from-orange-600 via-orange-600 to-amber-600 text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs text-orange-100 font-medium">Panel Operasional Admin / TU FIK</p>
          <h1 className="font-display text-2xl font-bold tracking-tight leading-snug">
            {currentUser.name}
          </h1>
          <p className="text-xs sm:text-sm text-orange-50/90 leading-relaxed">
            {opStatus.label} · {opStatus.detail}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('tickets')}
            className="min-h-[44px] px-4 rounded-xl bg-white text-orange-700 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs hover:bg-orange-50 active:scale-[0.98] transition whitespace-nowrap"
          >
            <Layers className="w-4 h-4" />
            <span>Buka Antrean ({untouched.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className="min-h-[44px] px-4 rounded-xl bg-orange-700/80 border border-orange-400/40 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-orange-700 transition whitespace-nowrap"
          >
            <CalendarCog className="w-4 h-4" />
            <span>Kalender & Stok</span>
          </button>
        </div>
      </div>

      {/* 4-Column Operational KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-orange-200 bg-orange-50/60 p-4">
          <p className="text-xs font-medium text-orange-800">Menunggu Diproses</p>
          <p className="font-display text-3xl font-bold text-orange-900 tabular-nums mt-1">
            {untouched.length}
          </p>
          <p className="text-[11px] text-orange-700 mt-1">Belum disentuh admin</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Mendekati / Terlambat</p>
          <p className="font-display text-3xl font-bold text-red-700 tabular-nums mt-1">
            {overdueOrApproaching.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Batas SLA 3–4 hari kerja</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Sedang Diproses</p>
          <p className="font-display text-3xl font-bold text-slate-900 tabular-nums mt-1">
            {inProgress.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Dalam pengerjaan TU</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Menunggu Pimpinan</p>
          <p className="font-display text-3xl font-bold text-indigo-700 tabular-nums mt-1">
            {waitingLeader.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Peminjaman fasilitas</p>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Untouched & Reminder Priority Queue */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <BellRing className="w-4 h-4 text-orange-600" />
              <span>Prioritas Tindak Lanjut & Pengingat SLA</span>
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('tickets')}
              className="text-xs font-semibold text-orange-600 hover:text-orange-700"
            >
              Semua Antrean
            </button>
          </div>

          {priorityQueue.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              Seluruh antrean prioritas dan pengingat SLA telah tertangani.
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 overflow-hidden">
              {priorityQueue.map((ticket) => {
                const sla = getSlaBadgeInfo(ticket, holidays);
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => openTicketDetail(ticket.id)}
                    className="w-full p-4 sm:px-5 text-left hover:bg-slate-50/80 transition flex items-start sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-orange-700 tabular-nums">
                          {ticket.id}
                        </span>
                        {sla.reminderTag && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Pengingat {sla.reminderTag}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-slate-900 line-clamp-1">
                        {ticket.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {ticket.applicantName} ·{' '}
                        {ticket.applicantOrganization || ticket.applicantProdi}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                        <StatusBadge status={ticket.status} compact />
                        <SlaInlineNotice slaState={sla.slaState} slaLabel={sla.slaLabel} />
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Admin Tools */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900">Pengaturan Operasional</h2>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-orange-300 flex items-center gap-3 transition"
            >
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">Jam & Kalender Libur TU</p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {holidays.length} hari libur terdaftar · Kecuali SLA
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-orange-300 flex items-center gap-3 transition"
            >
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Package className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">Inventaris & Kapasitas</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Atur kapasitas ruangan & stok alat FIK
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
