import React from 'react';
import {
  CheckCircle2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';

export const AccountView: React.FC = () => {
  const {
    currentUser,
    users,
    switchUser,
    logout,
    resetDemoData,
  } = useSigap();

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Akun & Layanan FIK
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Identitas terverifikasi kampus, kontak resmi TU FIK UPNVJ, dan pergantian peran uji coba.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Active Profile + Official Campus Contact */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-orange-600 text-white flex items-center justify-center font-display font-bold text-lg shrink-0">
                {currentUser.name
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900 truncate">{currentUser.name}</h2>
                <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                <p className="text-xs font-medium text-orange-700 mt-1">
                  Peran: {currentUser.role.toUpperCase()} · {currentUser.prodiOrUnit}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="font-mono text-slate-600 tabular-nums">{currentUser.identifier}</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Akun Kampus Aktif
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 text-xs text-slate-700">
            <h2 className="text-sm font-bold text-slate-900">
              Kontak & Jam Layanan Resmi FIK UPNVJ
            </h2>
            <div className="space-y-2.5 text-xs text-slate-600">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <span>Jl. RS. Fatmawati, Pondok Labu, Jakarta Selatan, 12450</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-orange-600 shrink-0" />
                <span>fik@upnvj.ac.id</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-orange-600 shrink-0" />
                <span className="font-mono tabular-nums">+62 851-8455-4123</span>
              </p>
              <div className="pt-2.5 border-t border-slate-100 space-y-1 text-slate-600">
                <p>Senin–Kamis: 08.00–16.00 WIB (istirahat 12.00–13.00 WIB)</p>
                <p>Jumat: 08.00–16.30 WIB (istirahat 11.30–13.00 WIB)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Role Switcher + Actions */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-orange-600" />
                <span>Ganti Peran / Persona Cepat</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Uji alur Mahasiswa, Admin/TU, dan Pimpinan secara langsung dalam satu portal.
              </p>
            </div>

            <div className="space-y-2">
              {users.map((u) => {
                const active = u.id === currentUser.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => switchUser(u.id)}
                    className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition ${
                      active
                        ? 'border-orange-500 bg-orange-50/70'
                        : 'border-slate-200 bg-white hover:border-orange-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{u.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {u.role.toUpperCase()} · {u.personaTag}
                      </p>
                    </div>
                    {active ? (
                      <span className="text-xs font-bold text-orange-700 shrink-0">Aktif</span>
                    ) : (
                      <UserCheck className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={resetDemoData}
              className="min-h-[46px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Data Demo</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="min-h-[46px] rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar Akun</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
