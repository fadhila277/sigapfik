import React, { useState } from 'react';
import {
  Bell,
  Building2,
  CalendarCog,
  ChevronDown,
  ClipboardList,
  Clock,
  FileText,
  Home,
  Layers,
  Lock,
  LogOut,
  Menu,
  RotateCcw,
  ShieldCheck,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { ActiveTab } from '../../types/sigap';
import { checkOperationalStatus } from '../../utils/dateAndSla';
import { SigapLogo } from '../common/SigapLogo';

export const WebPortalShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    users,
    currentUser,
    schedule,
    holidays,
    activeTab,
    setActiveTab,
    selectedTicketId,
    closeTicketDetail,
    openTicketDetail,
    switchUser,
    logout,
    resetDemoData,
    requestProtectedDownload,
    showToast,
    notifications,
  } = useSigap();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [personaOpen, setPersonaOpen] = useState(false);

  if (!currentUser) {
    return <>{children}</>;
  }

  const opStatus = checkOperationalStatus(new Date(), schedule, holidays);
  const unreadNotifs = notifications.filter(
    (n) => n.recipientId === currentUser.id && !n.isRead
  ).length;

  const sidebarNav: { id: ActiveTab; label: string; Icon: React.FC<{ className?: string }> }[] =
    currentUser.role === 'admin'
      ? [
          { id: 'home', label: 'Beranda Admin', Icon: Home },
          { id: 'tickets', label: 'Antrean Layanan', Icon: Layers },
          { id: 'settings', label: 'Kalender & Inventaris', Icon: CalendarCog },
          { id: 'notifications', label: 'Notifikasi', Icon: Bell },
          { id: 'account', label: 'Akun & Bantuan', Icon: User },
        ]
      : currentUser.role === 'pimpinan'
      ? [
          { id: 'home', label: 'Persetujuan Fasilitas', Icon: ShieldCheck },
          { id: 'tickets', label: 'Daftar Fasilitas', Icon: ClipboardList },
          { id: 'notifications', label: 'Notifikasi', Icon: Bell },
          { id: 'account', label: 'Akun & Bantuan', Icon: User },
        ]
      : [
          { id: 'home', label: 'Beranda', Icon: Home },
          { id: 'services', label: 'Katalog Surat', Icon: FileText },
          { id: 'facility', label: 'Pinjam Fasilitas', Icon: Building2 },
          { id: 'tickets', label: 'Tracking Pengajuan', Icon: ClipboardList },
          { id: 'notifications', label: 'Notifikasi', Icon: Bell },
          { id: 'account', label: 'Akun & Bantuan', Icon: User },
        ];

  const mobileBottomTabs: {
    id: ActiveTab;
    label: string;
    Icon: React.FC<{ className?: string }>;
  }[] =
    currentUser.role === 'admin'
      ? [
          { id: 'home', label: 'Beranda', Icon: Home },
          { id: 'tickets', label: 'Antrean', Icon: Layers },
          { id: 'settings', label: 'Kelola', Icon: CalendarCog },
          { id: 'account', label: 'Akun', Icon: User },
        ]
      : currentUser.role === 'pimpinan'
      ? [
          { id: 'home', label: 'Persetujuan', Icon: ShieldCheck },
          { id: 'tickets', label: 'Fasilitas', Icon: ClipboardList },
          { id: 'notifications', label: 'Notifikasi', Icon: Bell },
          { id: 'account', label: 'Akun', Icon: User },
        ]
      : [
          { id: 'home', label: 'Beranda', Icon: Home },
          { id: 'services', label: 'Surat', Icon: FileText },
          { id: 'facility', label: 'Fasilitas', Icon: Building2 },
          { id: 'tickets', label: 'Tracking', Icon: ClipboardList },
          { id: 'account', label: 'Akun', Icon: User },
        ];

  const handleNav = (tabId: ActiveTab) => {
    closeTicketDetail();
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const pageTitleMap: Record<ActiveTab, string> = {
    home:
      currentUser.role === 'admin'
        ? 'Beranda Operasional Admin TU'
        : currentUser.role === 'pimpinan'
        ? 'Persetujuan Pimpinan FIK'
        : 'Beranda Layanan',
    services: 'Katalog & Pengajuan Surat',
    facility: 'Peminjaman Ruangan & Peralatan',
    tickets:
      currentUser.role === 'admin'
        ? 'Antrean Pengajuan Masuk'
        : currentUser.role === 'pimpinan'
        ? 'Daftar Permohonan Fasilitas'
        : 'Tracking Pengajuan Saya',
    notifications: 'Notifikasi & Email Kampus',
    settings: 'Kalender Operasional & Inventaris',
    account: 'Akun & Kontak Layanan FIK',
  };

  const roleLabel =
    currentUser.role === 'admin'
      ? 'Admin TU'
      : currentUser.role === 'pimpinan'
      ? 'Pimpinan FIK'
      : 'Mahasiswa';

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 gap-5">
      <div className="space-y-5">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="w-full flex items-center gap-3 px-2 py-1 text-left"
        >
          <SigapLogo className="w-9 h-9" />
          <div className="min-w-0">
            <p className="font-display font-bold text-base text-slate-900 leading-none">
              SIGAP FIK
            </p>
            <p className="text-[11px] text-slate-500 mt-1 truncate">FIK UPNVJ Portal</p>
          </div>
        </button>

        {/* Primary Navigation */}
        <nav aria-label="Menu utama" className="space-y-1">
          {sidebarNav.map(({ id, label, Icon }) => {
            const active = !selectedTicketId && activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNav(id)}
                className={`w-full min-h-[42px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-sm transition whitespace-nowrap ${
                  active
                    ? 'bg-orange-50 text-orange-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-orange-600' : 'text-slate-400'}`}
                  />
                  <span className="truncate">{label}</span>
                </span>
                {id === 'notifications' && unreadNotifs > 0 && (
                  <span className="text-xs font-mono font-bold text-orange-700 tabular-nums">
                    {unreadNotifs}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Live TU Operational Status */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
            <Clock className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span className="truncate">{opStatus.label}</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">{opStatus.detail}</p>
        </div>
      </div>

      {/* Bottom Persona Switcher & PRD Utilities */}
      <div className="space-y-2.5 pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={() => setPersonaOpen((v) => !v)}
          className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-orange-300 flex items-center justify-between gap-2 text-xs font-semibold text-slate-800 transition"
        >
          <span className="flex items-center gap-2 truncate">
            <ShieldCheck className="w-4 h-4 text-orange-600 shrink-0" />
            <span className="truncate">Ganti Peran Uji PRD</span>
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${
              personaOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {personaOpen && (
          <div className="space-y-1.5 max-h-60 overflow-y-auto mobile-scroll pr-0.5">
            {users
              .filter((u) => u.isActive)
              .map((u) => {
                const isCurrent = currentUser.id === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      switchUser(u.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-lg border text-left flex items-center justify-between gap-2 transition ${
                      isCurrent
                        ? 'border-orange-500 bg-orange-50 text-orange-950'
                        : 'border-slate-200 bg-white hover:border-orange-300 text-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{u.name}</p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {u.role.toUpperCase()} · {u.personaTag}
                      </p>
                    </div>
                    {isCurrent && <UserCheck className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                  </button>
                );
              })}

            <div className="pt-1.5 space-y-1">
              <button
                type="button"
                onClick={() => {
                  switchUser('usr-andini');
                  setActiveTab('tickets');
                  openTicketDetail('SGP-SUR-2026-0101');
                  setMobileMenuOpen(false);
                }}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-left text-[11px] font-medium text-slate-700"
              >
                Uji Revisi Tiket Sama (Andini)
              </button>
              <button
                type="button"
                onClick={() => {
                  switchUser('usr-dika');
                  setActiveTab('facility');
                  setMobileMenuOpen(false);
                }}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-left text-[11px] font-medium text-slate-700"
              >
                Uji Konflik Jadwal (Dika)
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  const res = requestProtectedDownload('SGP-SUR-2026-0098');
                  showToast(res.message, 'info');
                  setMobileMenuOpen(false);
                }}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-left text-[11px] font-medium text-slate-700 flex items-center gap-1.5"
              >
                <Lock className="w-3 h-3 text-orange-600 shrink-0" />
                <span>Uji Unduh Terproteksi (F06)</span>
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={resetDemoData}
            className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="min-h-[38px] px-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-medium text-red-700 flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh w-full bg-slate-50 flex">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 bg-white border-r border-slate-200 sticky top-0 h-dvh">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 backdrop-blur-[2px] flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-[280px] max-w-[85vw] h-full bg-white shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-end p-2 border-b border-slate-100">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{SidebarContent}</div>
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col min-h-dvh">
        {/* Sticky Top Workspace Header */}
        <header className="h-14 lg:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden min-h-[40px] min-w-[40px] -ml-1 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <SigapLogo className="w-7 h-7 lg:hidden" />
              <span className="font-display font-bold text-slate-900 whitespace-nowrap shrink-0 lg:hidden">
                SIGAP FIK
              </span>
              <span className="hidden lg:inline text-slate-400 whitespace-nowrap shrink-0">
                {roleLabel}
              </span>
              <span className="hidden lg:inline text-slate-300">/</span>
              <span className="hidden lg:inline font-display font-semibold text-slate-900 truncate">
                {selectedTicketId ? `Detail Tiket · ${selectedTicketId}` : pageTitleMap[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('notifications')}
              aria-label="Notifikasi"
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center relative text-slate-600 hover:bg-slate-100 transition"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifs > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-orange-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifs}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNav('account')}
              className="hidden sm:flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 hover:border-orange-300 bg-white transition text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-orange-600 text-white flex items-center justify-center font-display font-bold text-xs shrink-0">
                {currentUser.name
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')}
              </div>
              <div className="min-w-0 max-w-[160px]">
                <p className="text-xs font-semibold text-slate-900 truncate">{currentUser.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{roleLabel}</p>
              </div>
            </button>

          </div>
        </header>

        {/* Scrollable Content Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (Hidden on Desktop >= lg) */}
      <nav
        aria-label="Navigasi mobile"
        className={`lg:hidden fixed bottom-0 inset-x-0 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid z-30 ${
          mobileBottomTabs.length === 5 ? 'grid-cols-5' : 'grid-cols-4'
        }`}
      >
        {mobileBottomTabs.map(({ id, label, Icon }) => {
          const active = !selectedTicketId && activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNav(id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition whitespace-nowrap ${
                active ? 'text-orange-600' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
              <span className={`text-[10px] tracking-tight ${active ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
