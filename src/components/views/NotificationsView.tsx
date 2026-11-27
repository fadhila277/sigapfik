import React, { useState } from 'react';
import { Bell, CheckCheck, ChevronRight, Mail } from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { formatDateTimeId } from '../../utils/dateAndSla';

export const NotificationsView: React.FC = () => {
  const {
    currentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    openTicketDetail,
    setActiveTab,
  } = useSigap();

  const [channelFilter, setChannelFilter] = useState<'semua' | 'dashboard' | 'email'>('semua');

  if (!currentUser) return null;

  const myNotifs = notifications.filter((n) => n.recipientId === currentUser.id);
  const filtered = myNotifs.filter(
    (n) => channelFilter === 'semua' || n.channel === channelFilter
  );

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Notifikasi & Email Kampus
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Pemberitahuan perubahan status, revisi, persetujuan, dan surat selesai (F07).
          </p>
        </div>
        {myNotifs.some((n) => !n.isRead) && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="min-h-[40px] px-3.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Tandai Semua Dibaca</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/70 rounded-xl max-w-md">
        {(
          [
            { id: 'semua', label: 'Semua' },
            { id: 'dashboard', label: 'Aplikasi' },
            { id: 'email', label: 'Email Kampus' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setChannelFilter(item.id)}
            className={`min-h-[38px] rounded-lg text-xs font-semibold transition ${
              channelFilter === item.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <Bell className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">Belum ada notifikasi</p>
          <p className="text-xs text-slate-500">
            Notifikasi otomatis muncul saat pengajuan diproses, perlu revisi, atau selesai.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 overflow-hidden">
          {filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                markNotificationRead(n.id);
                setActiveTab('tickets');
                openTicketDetail(n.ticketId);
              }}
              className={`w-full p-4 sm:px-5 text-left flex items-start justify-between gap-4 transition ${
                n.isRead ? 'bg-white hover:bg-slate-50' : 'bg-orange-50/40 hover:bg-orange-50/70'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                {n.channel === 'email' ? (
                  <Mail className="w-4 h-4 text-orange-600" />
                ) : (
                  <Bell className="w-4 h-4 text-orange-600" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900 truncate">{n.title}</p>
                  {!n.isRead && (
                    <span className="text-xs font-bold text-orange-700 shrink-0">Baru</span>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{n.body}</p>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  {n.channel === 'email' ? 'Email Kampus' : 'Notifikasi Dashboard'} ·{' '}
                  {formatDateTimeId(n.createdAt)}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
