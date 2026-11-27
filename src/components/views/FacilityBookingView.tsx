import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileUp,
  Package,
  Users,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { UPCOMING_BOOKING_DATE } from '../../data/seedData';
import { ApplicantCategory } from '../../types/sigap';
import { formatShortDate, toDateKey } from '../../utils/dateAndSla';

const CATEGORIES: ApplicantCategory[] = [
  'Ormawa',
  'KSM',
  'Mahasiswa / Kegiatan Lainnya',
];

export const FacilityBookingView: React.FC = () => {
  const {
    currentUser,
    inventory,
    tickets,
    validateFacilityBooking,
    submitFacilityTicket,
    openTicketDetail,
    setActiveTab,
  } = useSigap();

  const activeItems = inventory.filter((i) => i.isActive);
  const activeRooms = activeItems.filter((i) => i.kind === 'ruangan');
  const activeEquipment = activeItems.filter((i) => i.kind === 'peralatan');

  const tomorrow = useMemo(() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 2);
    return toDateKey(dt);
  }, []);

  const [facilityId, setFacilityId] = useState<string>(activeRooms[0]?.id || activeItems[0]?.id || '');
  const [date, setDate] = useState<string>(tomorrow);
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('12:00');
  const [quantity, setQuantity] = useState<number>(20);
  const [category, setCategory] = useState<ApplicantCategory>('Ormawa');
  const [orgName, setOrgName] = useState<string>(currentUser?.organization || 'HIMA S1 Sistem Informasi');
  const [activityName, setActivityName] = useState<string>('');
  const [selectedEq, setSelectedEq] = useState<Record<string, number>>({});
  const [attachment, setAttachment] = useState<{
    fileName: string;
    fileSizeMb: number;
    fileType: string;
  } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedFacility = activeItems.find((i) => i.id === facilityId) || activeItems[0];

  const equipmentNeeds = useMemo(() => {
    return Object.entries(selectedEq)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = activeEquipment.find((e) => e.id === id);
        return {
          facilityId: id,
          name: item?.name || id,
          quantity: qty,
        };
      });
  }, [selectedEq, activeEquipment]);

  const currentRequest = useMemo(
    () => ({
      facilityId: selectedFacility?.id || '',
      facilityName: selectedFacility?.name || '',
      date,
      startTime,
      endTime,
      quantityOrParticipants: Number(quantity) || 0,
      unitLabel: selectedFacility?.unitLabel || 'orang',
      applicantCategory: category,
      organizationName: orgName,
      activityName: activityName || 'Kegiatan Mahasiswa FIK',
      equipmentNeeds,
    }),
    [selectedFacility, date, startTime, endTime, quantity, category, orgName, activityName, equipmentNeeds]
  );

  const validation = useMemo(
    () => validateFacilityBooking(currentRequest),
    [currentRequest, validateFacilityBooking]
  );

  const activeBookingsOnSelectedDate = useMemo(() => {
    return tickets.filter(
      (t) =>
        t.kind === 'fasilitas' &&
        t.facilityRequest?.date === date &&
        t.status !== 'Ditolak' &&
        t.status !== 'Dibatalkan'
    );
  }, [tickets, date]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSubmitError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeMb = Number((file.size / (1024 * 1024)).toFixed(2));
    if (sizeMb > 100) {
      setSubmitError(`File ${file.name} (${sizeMb} MB) melebihi batas 100 MB.`);
      return;
    }
    setAttachment({
      fileName: file.name,
      fileSizeMb: Math.max(0.1, sizeMb),
      fileType: file.type || 'application/pdf',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!activityName.trim()) {
      setSubmitError('Isi nama kegiatan terlebih dahulu.');
      return;
    }
    if (!attachment) {
      setSubmitError('Unggah surat pendukung kegiatan (PDF, maks. 100 MB).');
      return;
    }
    if (!validation.valid) {
      setSubmitError(
        validation.capacityError ||
          validation.conflicts[0] ||
          validation.stockErrors[0] ||
          'Periksa kembali ketersediaan jadwal dan kapasitas.'
      );
      return;
    }

    const res = submitFacilityTicket({
      request: currentRequest,
      attachment,
    });
    if (!res.ok) {
      setSubmitError(res.message);
      return;
    }
    if (res.ticketId) {
      setActiveTab('tickets');
      openTicketDetail(res.ticketId);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Peminjaman Fasilitas & Peralatan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Validasi jadwal, kapasitas ruangan, dan stok peralatan otomatis sebelum diteruskan ke
            Admin TU & Pimpinan FIK.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFacilityId('fac-digi-lab');
            setDate(UPCOMING_BOOKING_DATE);
            setStartTime('13:30');
            setEndTime('15:30');
            setQuantity(8);
          }}
          className="min-h-[40px] px-4 rounded-xl bg-orange-50 border border-orange-200 text-xs font-semibold text-orange-700 hover:bg-orange-100 whitespace-nowrap shrink-0 transition self-start"
        >
          Simulasi Konflik Jadwal (Digi Lab)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Form (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Step 1: Select Room or Equipment */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-orange-600" />
                <span>1. Pilih Ruangan / Fasilitas Utama</span>
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {activeItems.length} tersedia
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeItems.map((item) => {
                const selected = item.id === selectedFacility?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setFacilityId(item.id);
                      if (quantity > item.capacityOrStock) {
                        setQuantity(Math.min(item.capacityOrStock, 4));
                      }
                    }}
                    className={`min-h-[60px] p-3 rounded-xl border text-left transition ${
                      selected
                        ? 'border-orange-500 bg-orange-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900 line-clamp-1">{item.name}</p>
                    <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                      Maks. {item.capacityOrStock} {item.unitLabel}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedFacility && (
              <p className="text-xs text-slate-600 bg-slate-50 rounded-xl px-3.5 py-2.5">
                {selectedFacility.note}
              </p>
            )}
          </div>

          {/* Step 2: Date, Time & Capacity */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-orange-600" />
              <span>2. Jadwal & Jumlah Kebutuhan</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1 sm:col-span-2 lg:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">Tanggal</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono focus:bg-white focus:border-orange-500 focus:outline-none"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Jam Mulai</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono focus:bg-white focus:border-orange-500 focus:outline-none"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Jam Selesai</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono focus:bg-white focus:border-orange-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-1 max-w-xs">
              <label className="block text-xs font-semibold text-slate-700">
                Jumlah ({selectedFacility?.unitLabel || 'orang'})
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono tabular-nums focus:bg-white focus:border-orange-500 focus:outline-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* Step 3: Additional Equipment Needs */}
          {selectedFacility?.kind === 'ruangan' && activeEquipment.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Package className="w-4 h-4 text-orange-600" />
                <span>3. Tambahan Peralatan (Opsional)</span>
              </h2>
              <div className="divide-y divide-slate-100">
                {activeEquipment.map((eq) => {
                  const qty = selectedEq[eq.id] || 0;
                  return (
                    <div
                      key={eq.id}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800">{eq.name}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          Stok inventaris: {eq.capacityOrStock} {eq.unitLabel}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedEq((prev) => ({ ...prev, [eq.id]: Math.max(0, qty - 1) }))
                          }
                          className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-bold text-slate-700"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-mono font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedEq((prev) => ({ ...prev, [eq.id]: qty + 1 }))
                          }
                          className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-bold text-slate-700"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Applicant Category & Supporting Letter */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              {selectedFacility?.kind === 'ruangan' ? '4.' : '3.'} Kategori Pemohon & Surat
              Pendukung
            </h2>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Asal / Kategori Kegiatan (FR-11.1)
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition ${
                      category === cat
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Organisasi / Kelompok
                </label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Contoh: HIMA S1 SI / KSM Cyber"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm focus:bg-white focus:border-orange-500 focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Kegiatan *
                </label>
                <input
                  type="text"
                  value={activityName}
                  onChange={(e) => setActivityName(e.target.value)}
                  placeholder="Contoh: Pelatihan UI/UX & Bedah PRD"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm focus:bg-white focus:border-orange-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="min-h-[84px] rounded-xl border border-dashed border-orange-300 bg-orange-50/40 hover:bg-orange-50 p-4 flex flex-col items-center justify-center gap-1 cursor-pointer text-center transition">
                <FileUp className="w-4 h-4 text-orange-600" />
                <span className="text-xs font-semibold text-orange-800">
                  {attachment ? attachment.fileName : 'Unggah Surat Pendukung (PDF, maks. 100 MB)'}
                </span>
                {attachment && (
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {attachment.fileSizeMb} MB
                  </span>
                )}
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setAttachment({
                    fileName: 'Surat_Permohonan_Fasilitas.pdf',
                    fileSizeMb: 1.4,
                    fileType: 'application/pdf',
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
              >
                Pakai Contoh Surat Pendukung (1.4 MB)
              </button>
            </div>
          </div>
        </div>

        {/* Right Sticky Summary & Live Validation Column (5 cols) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Ringkasan & Validasi Jadwal
            </h2>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Fasilitas</span>
                <span className="font-semibold text-slate-900 text-right">
                  {selectedFacility?.name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Tanggal & Waktu</span>
                <span className="font-mono text-slate-900 tabular-nums text-right">
                  {formatShortDate(date)} · {startTime}–{endTime} WIB
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Kapasitas Diminta</span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {quantity} {selectedFacility?.unitLabel}
                </span>
              </div>
            </div>

            {validation.valid ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-2.5 text-xs text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  Jadwal & kapasitas tersedia pada {formatShortDate(date)} ({startTime}–{endTime} WIB).
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 space-y-1.5 text-xs text-red-800">
                {validation.capacityError && (
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <p>{validation.capacityError}</p>
                  </div>
                )}
                {validation.conflicts.map((c, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <p>{c}</p>
                  </div>
                ))}
                {validation.stockErrors.map((s, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <p>{s}</p>
                  </div>
                ))}
              </div>
            )}

            {activeBookingsOnSelectedDate.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-1.5">
                <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-orange-600" />
                  <span>Jadwal terpakai pada {formatShortDate(date)}:</span>
                </p>
                {activeBookingsOnSelectedDate.map((b) => (
                  <p key={b.id} className="text-[11px] text-slate-500 font-mono tabular-nums">
                    · {b.facilityRequest?.facilityName} ({b.facilityRequest?.startTime}–
                    {b.facilityRequest?.endTime}) · {b.status}
                  </p>
                ))}
              </div>
            )}
          </div>

          {submitError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2 text-xs text-red-800">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <p>{submitError}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={!validation.valid}
            className={`w-full min-h-[48px] rounded-xl font-semibold text-sm transition ${
              validation.valid
                ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm active:scale-[0.98]'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            Ajukan Peminjaman Fasilitas
          </button>
        </div>
      </form>
    </div>
  );
};
