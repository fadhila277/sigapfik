import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Edit3,
  Package,
  Plus,
  Power,
  Trash2,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { FacilityInventoryItem, OperationalSchedule } from '../../types/sigap';
import { checkOperationalStatus, formatShortDate } from '../../utils/dateAndSla';
import { BottomSheet } from '../common/BottomSheet';

export const AdminSettingsView: React.FC = () => {
  const {
    schedule,
    holidays,
    inventory,
    saveSchedule,
    addHoliday,
    removeHoliday,
    saveInventoryItem,
    toggleInventoryActive,
  } = useSigap();

  const [tab, setTab] = useState<'kalender' | 'inventaris'>('kalender');
  const [schedDraft, setSchedDraft] = useState<OperationalSchedule>(schedule);
  const [holDate, setHolDate] = useState('');
  const [holName, setHolName] = useState('');
  const [holCat, setHolCat] = useState<'Nasional' | 'Fakultas'>('Fakultas');

  // Inventory Edit/Add Modal
  const [invSheetOpen, setInvSheetOpen] = useState(false);
  const [editingInv, setEditingInv] = useState<FacilityInventoryItem>({
    id: '',
    name: '',
    kind: 'peralatan',
    capacityOrStock: 1,
    unitLabel: 'unit',
    note: '',
    isActive: true,
  });

  const opStatus = checkOperationalStatus(new Date(), schedDraft, holidays);

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    saveSchedule(schedDraft);
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holDate || !holName.trim()) return;
    addHoliday(holDate, holName, holCat);
    setHolDate('');
    setHolName('');
  };

  const openEditInv = (item?: FacilityInventoryItem) => {
    if (item) {
      setEditingInv(item);
    } else {
      setEditingInv({
        id: `fac-${Date.now()}`,
        name: '',
        kind: 'peralatan',
        capacityOrStock: 1,
        unitLabel: 'unit',
        note: '',
        isActive: true,
      });
    }
    setInvSheetOpen(true);
  };

  const handleSaveInv = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInv.name.trim()) return;
    saveInventoryItem({
      ...editingInv,
      capacityOrStock: Math.max(0, Number(editingInv.capacityOrStock)),
    });
    setInvSheetOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Operasional & Inventaris
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Atur kalender hari libur, jam layanan TU (F10), serta kapasitas dan stok fasilitas (F12).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-xl w-full md:w-80">
          <button
            type="button"
            onClick={() => setTab('kalender')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              tab === 'kalender'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Kalender & Jam TU</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('inventaris')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              tab === 'inventaris'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Inventaris ({inventory.length})</span>
          </button>
        </div>
      </div>

      {tab === 'kalender' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 flex items-start gap-3 text-xs text-orange-900">
            <Clock className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Status Saat Ini: {opStatus.label}</p>
              <p className="mt-0.5">{opStatus.detail}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Operational Hours Form */}
            <form
              onSubmit={handleSaveSchedule}
              className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <h2 className="text-sm font-bold text-slate-900">Jam Operasional TU (Senin–Jumat)</h2>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-orange-700">Senin – Kamis</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-500">Jam Mulai</label>
                    <input
                      type="time"
                      value={schedDraft.monThuStart}
                      onChange={(e) =>
                        setSchedDraft((p) => ({ ...p, monThuStart: e.target.value }))
                      }
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Jam Selesai</label>
                    <input
                      type="time"
                      value={schedDraft.monThuEnd}
                      onChange={(e) => setSchedDraft((p) => ({ ...p, monThuEnd: e.target.value }))}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Mulai Istirahat</label>
                    <input
                      type="time"
                      value={schedDraft.monThuBreakStart}
                      onChange={(e) =>
                        setSchedDraft((p) => ({ ...p, monThuBreakStart: e.target.value }))
                      }
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Selesai Istirahat</label>
                    <input
                      type="time"
                      value={schedDraft.monThuBreakEnd}
                      onChange={(e) =>
                        setSchedDraft((p) => ({ ...p, monThuBreakEnd: e.target.value }))
                      }
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <p className="text-xs font-semibold text-orange-700">Jumat</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-500">Jam Mulai</label>
                    <input
                      type="time"
                      value={schedDraft.friStart}
                      onChange={(e) => setSchedDraft((p) => ({ ...p, friStart: e.target.value }))}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Jam Selesai</label>
                    <input
                      type="time"
                      value={schedDraft.friEnd}
                      onChange={(e) => setSchedDraft((p) => ({ ...p, friEnd: e.target.value }))}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Mulai Istirahat</label>
                    <input
                      type="time"
                      value={schedDraft.friBreakStart}
                      onChange={(e) =>
                        setSchedDraft((p) => ({ ...p, friBreakStart: e.target.value }))
                      }
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Selesai Istirahat</label>
                    <input
                      type="time"
                      value={schedDraft.friBreakEnd}
                      onChange={(e) =>
                        setSchedDraft((p) => ({ ...p, friBreakEnd: e.target.value }))
                      }
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition"
              >
                Simpan Jadwal Operasional
              </button>
            </form>

            {/* Holidays List & Form */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Kalender Hari Libur & Layanan Tutup
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tanggal yang ditambahkan tidak dihitung sebagai hari kerja pada estimasi 3–4 hari.
                </p>
              </div>

              <form onSubmit={handleAddHoliday} className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="date"
                    value={holDate}
                    onChange={(e) => setHolDate(e.target.value)}
                    className="min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
                    required
                  />
                  <select
                    value={holCat}
                    onChange={(e) => setHolCat(e.target.value as 'Nasional' | 'Fakultas')}
                    className="min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  >
                    <option value="Fakultas">Libur Fakultas</option>
                    <option value="Nasional">Libur Nasional</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={holName}
                    onChange={(e) => setHolName(e.target.value)}
                    placeholder="Nama hari libur / keterangan..."
                    className="flex-1 min-h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                    required
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>
              </form>

              <div className="divide-y divide-slate-100 pt-1">
                {holidays.map((h) => (
                  <div key={h.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{h.name}</p>
                      <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                        {formatShortDate(h.date)} · {h.category}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeHoliday(h.id)}
                      aria-label="Hapus tanggal libur"
                      className="min-h-[38px] min-w-[38px] rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'inventaris' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-600">
              Perubahan stok langsung menjadi batas validasi peminjaman fasilitas (FR-12.3).
            </p>
            <button
              type="button"
              onClick={() => openEditInv()}
              className="min-h-[40px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Fasilitas</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {inventory.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 flex items-start justify-between gap-3 ${
                  item.isActive
                    ? 'border-slate-200 bg-white'
                    : 'border-slate-200 bg-slate-100/70 opacity-75'
                }`}
              >
                <div className="min-w-0 space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900 truncate">{item.name}</p>
                    <span className="text-xs font-semibold text-slate-500">
                      · {item.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <p className="text-xs font-mono font-semibold text-orange-700 tabular-nums">
                    Kapasitas / Stok: {item.capacityOrStock} {item.unitLabel}
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.note}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditInv(item)}
                    aria-label="Ubah inventaris"
                    className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-orange-300 flex items-center justify-center"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleInventoryActive(item.id)}
                    aria-label={item.isActive ? 'Nonaktifkan fasilitas' : 'Aktifkan fasilitas'}
                    className={`min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center ${
                      item.isActive
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-300 bg-white text-slate-500'
                    }`}
                  >
                    <Power className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inventory Edit/Create Modal */}
      <BottomSheet
        open={invSheetOpen}
        onClose={() => setInvSheetOpen(false)}
        title="Kelola Data Fasilitas & Stok"
        subtitle="Langsung terhubung ke validator peminjaman F11"
      >
        <form onSubmit={handleSaveInv} className="space-y-3.5">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Nama Fasilitas / Peralatan
            </label>
            <input
              type="text"
              value={editingInv.name}
              onChange={(e) => setEditingInv((p) => ({ ...p, name: e.target.value }))}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Jenis</label>
              <select
                value={editingInv.kind}
                onChange={(e) => {
                  const kind = e.target.value as 'ruangan' | 'peralatan';
                  setEditingInv((p) => ({
                    ...p,
                    kind,
                    unitLabel: kind === 'ruangan' ? 'orang' : 'unit',
                  }));
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
              >
                <option value="ruangan">Ruangan</option>
                <option value="peralatan">Peralatan</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Maks. {editingInv.unitLabel}
              </label>
              <input
                type="number"
                min={0}
                value={editingInv.capacityOrStock}
                onChange={(e) =>
                  setEditingInv((p) => ({ ...p, capacityOrStock: Number(e.target.value) }))
                }
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono tabular-nums"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">Catatan Inventaris</label>
            <textarea
              rows={2}
              value={editingInv.note}
              onChange={(e) => setEditingInv((p) => ({ ...p, note: e.target.value }))}
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm"
          >
            Simpan Data Inventaris
          </button>
        </form>
      </BottomSheet>
    </div>
  );
};
