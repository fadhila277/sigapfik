import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckSquare,
  ChevronRight,
  Clock,
  FileUp,
  Search,
  Square,
} from 'lucide-react';
import { useSigap } from '../../context/SigapContext';
import { SERVICE_CATALOG } from '../../data/seedData';
import { ServiceCatalogItem, ServiceGroup } from '../../types/sigap';
import { checkOperationalStatus } from '../../utils/dateAndSla';

const GROUPS: ('Semua' | ServiceGroup)[] = [
  'Semua',
  'Administrasi Kemahasiswaan',
  'Riset / KP / Magang',
  'Proposal',
  'Tugas Akhir / Skripsi',
];

export const ServiceCatalogAndFormView: React.FC = () => {
  const { schedule, holidays, submitLetterTicket, openTicketDetail, setActiveTab } = useSigap();

  const [selectedGroup, setSelectedGroup] = useState<'Semua' | ServiceGroup>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedService, setSelectedService] = useState<ServiceCatalogItem | null>(null);

  // Dynamic form state
  const [checkedReqs, setCheckedReqs] = useState<Record<number, boolean>>({});
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [fileData, setFileData] = useState<{
    fileName: string;
    fileSizeMb: number;
    fileType: string;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const opStatus = checkOperationalStatus(new Date(), schedule, holidays);

  const filteredServices = SERVICE_CATALOG.filter((srv) => {
    const matchGroup = selectedGroup === 'Semua' || srv.group === selectedGroup;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      srv.title.toLowerCase().includes(q) ||
      srv.description.toLowerCase().includes(q) ||
      srv.group.toLowerCase().includes(q);
    return matchGroup && matchSearch;
  });

  const startServiceForm = (srv: ServiceCatalogItem) => {
    setSelectedService(srv);
    setCheckedReqs({});
    setFormValues({});
    setFileData(null);
    setFormError(null);
  };

  const handleRealFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeMb = Number((file.size / (1024 * 1024)).toFixed(2));
    if (sizeMb > 100) {
      setFormError(
        `File "${file.name}" berukuran ${sizeMb} MB melebihi batas maksimal 100 MB per file.`
      );
      setFileData(null);
      return;
    }
    setFileData({
      fileName: file.name,
      fileSizeMb: Math.max(0.1, sizeMb),
      fileType: file.type || 'application/pdf',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    setFormError(null);

    const allChecked = selectedService.requirements.every((_, idx) => checkedReqs[idx]);
    if (!allChecked) {
      setFormError('Centang seluruh checklist persyaratan sebelum mengirim pengajuan.');
      return;
    }

    for (const field of selectedService.fields) {
      if (field.required && !formValues[field.key]?.trim()) {
        setFormError(`Kolom "${field.label}" wajib diisi.`);
        return;
      }
    }

    if (!fileData) {
      setFormError('Unggah dokumen persyaratan (PDF diutamakan, maks. 100 MB).');
      return;
    }

    if (fileData.fileSizeMb > 100) {
      setFormError('File melebihi batas 100 MB dan ditolak sistem.');
      return;
    }

    const res = submitLetterTicket({
      serviceId: selectedService.id,
      formValues,
      attachment: fileData,
    });

    if (!res.ok) {
      setFormError(res.message);
      return;
    }

    if (res.ticketId) {
      setSelectedService(null);
      setActiveTab('tickets');
      openTicketDetail(res.ticketId);
    }
  };

  // Detail Form View (2-column on desktop)
  if (selectedService) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setSelectedService(null)}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-orange-600"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Layanan</span>
        </button>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Service Header + Form Inputs + Upload */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5">
              <p className="text-xs font-medium text-orange-700">
                {selectedService.group} · Estimasi {selectedService.estimateDays}
              </p>
              <h1 className="font-display text-xl font-bold text-slate-900">
                {selectedService.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {selectedService.description}
              </p>
            </div>

            {!opStatus.isOpen && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <span className="font-semibold">{opStatus.label}:</span> Pengajuan tetap tercatat
                  dan masuk antrean untuk diproses pada jam operasional berikutnya.
                </p>
              </div>
            )}

            {/* Dynamic Fields */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900">Formulir Informasi Pengajuan</h2>
              {selectedService.fields.map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    {field.label} {field.required && <span className="text-orange-600">*</span>}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      value={formValues[field.key] || ''}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-orange-500 focus:outline-none"
                      required={field.required}
                    />
                  ) : (
                    <input
                      type={field.type}
                      value={formValues[field.key] || ''}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-orange-500 focus:outline-none"
                      required={field.required}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Document Upload */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Unggah Berkas Persyaratan</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Format PDF diutamakan · Batas maksimal 100 MB per file.
                </p>
              </div>

              <label className="min-h-[96px] rounded-xl border border-dashed border-orange-300 bg-orange-50/40 hover:bg-orange-50 p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center">
                <FileUp className="w-5 h-5 text-orange-600" />
                <span className="text-xs sm:text-sm font-semibold text-orange-800">
                  {fileData ? fileData.fileName : 'Pilih File PDF dari Perangkat'}
                </span>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {fileData ? `${fileData.fileSizeMb} MB · Siap dikirim` : 'Maks. 100 MB'}
                </span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleRealFileChange}
                  className="sr-only"
                />
              </label>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setFileData({
                      fileName: `Berkas_${selectedService.id.replace('srv-', '')}.pdf`,
                      fileSizeMb: 3.6,
                      fileType: 'application/pdf',
                    });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 whitespace-nowrap"
                >
                  Pakai Contoh PDF (3.6 MB)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFileData(null);
                    setFormError(
                      'File "Lampiran_Besar.pdf" berukuran 118 MB melebihi batas maksimal 100 MB per file. Unggahan ditolak.'
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-xs font-medium text-red-700 whitespace-nowrap"
                >
                  Uji File &gt;100 MB (Ditolak)
                </button>
              </div>
            </div>
          </div>

          {/* Right Sticky Column: Requirements Checklist & Submit */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Checklist Persyaratan Wajib</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Centang seluruh berkas sebelum mengirim pengajuan.
                </p>
              </div>
              <div className="space-y-2">
                {selectedService.requirements.map((req, idx) => {
                  const checked = !!checkedReqs[idx];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setCheckedReqs((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className={`w-full min-h-[44px] p-3 rounded-xl border text-left flex items-start gap-2.5 transition ${
                        checked
                          ? 'border-orange-300 bg-orange-50/50 text-slate-900'
                          : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span className="text-xs leading-relaxed">{req}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {formError && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-xs text-red-800">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{formError}</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm shadow-sm active:scale-[0.98] transition"
            >
              Kirim Pengajuan Surat
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Catalog Grid View
  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Katalog Layanan Surat
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Pilih layanan sesuai kelompok New FIK untuk melihat checklist persyaratan dan formulir
            pengajuan.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari surat aktif, riset, magang..."
            className="w-full min-h-[42px] pl-10 pr-3.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {GROUPS.map((grp) => (
          <button
            key={grp}
            type="button"
            onClick={() => setSelectedGroup(grp)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition ${
              selectedGroup === grp
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-orange-300'
            }`}
          >
            {grp}
          </button>
        ))}
      </div>

      {/* Responsive Catalog Cards Grid */}
      {filteredServices.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Layanan tidak ditemukan untuk kata kunci tersebut.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredServices.map((srv) => (
            <button
              key={srv.id}
              type="button"
              onClick={() => startServiceForm(srv)}
              className="rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-orange-300 hover:shadow-xs transition flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-medium text-orange-700">
                  {srv.group} · {srv.estimateDays}
                </p>
                <h2 className="text-base font-bold text-slate-900 leading-snug">{srv.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {srv.description}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {srv.requirements.length} syarat · {srv.fields.length} isian
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-orange-600">
                  Ajukan <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
